module Query
  class Users < Query::Query
    private

    def defaults
      {
        # Whether to filter out users that aren't part of the profile. If this is false,
        # users outside the profile are included but have NULL scores
        profile_users: true,

        # Profile ID to use when fetching scores and other profile-scoped calculations (e.g. last_seen)
        profile_id: nil,

        # Only include users that are part of this segment
        segment_id: nil,

        # Only include users that are part of this group
        group_id: nil,

        # Only include the following user(s). The value can be a single user ID or array of user IDs.
        # When specified, the blacklist is *not* respected. Blacklisted users (including users that are part
        # of a blacklisted group) will be included provided that the ID(s) are present
        user_id: nil,

        # Fields to include in the output
        include_tracking_id: true,
        include_score: true,
        include_score_yesterday: true,
        include_score_last_period: true,
        include_score_change: true,
        include_first_seen: true,
        include_last_seen: true,
        include_name: true,
        include_email: true,
        include_display_name: true
      }
    end

    def select
      select = ['users.id']
      select << 'users.tracking_id' if @options[:include_tracking_id]

      select << 'user_calculations.score' if @options[:include_score]
      select << 'user_calculations.score_yesterday' if @options[:include_score_yesterday]
      select << 'user_calculations.score_last_period' if @options[:include_score_last_period]
      select << 'user_calculations.score_change' if @options[:include_score_change]

      select << "#{tenure_expr('created_at_trait.last_value')} AS first_seen" if @options[:include_first_seen]
      select << 'last_seen' if @options[:include_last_seen]

      select << 'name_trait.last_value AS name' if @options[:include_name]
      select << 'email_trait.last_value AS email' if @options[:include_email]

      if @options[:include_display_name]
        select << %(
          COALESCE(
            name_trait.last_value,
            email_trait.last_value,
            users.tracking_id
          ) AS display_name
        )
      end

      select
    end

    def from
      'users'
    end

    def joins
      joins = []

      if @options[:profile_users]
        joins << 'INNER JOIN profile_users ON users.id = profile_users.user_id'
        joins << 'LEFT JOIN user_calculations USING (user_id, profile_id)'
      else
        joins << 'LEFT JOIN user_calculations ON users.id = user_calculations.user_id'
      end

      joins << trait_join('name') if @options[:include_name] || @options[:include_display_name] || @options[:matches]
      joins << trait_join('email') if @options[:include_email] || @options[:include_display_name] || @options[:matches]
      joins << trait_join('created_at') if @options[:include_first_seen]

      if @options[:group_id]
        @args << @options[:group_id]
        joins << %(
          INNER JOIN user_groups
          ON user_groups.user_id = users.id
          AND user_groups.group_id = ?
        )
      end

      if @options[:include_last_seen]
        @args << @options[:profile_id]
        joins << %(
          LEFT JOIN (
            SELECT user_id, #{last_active_expr} AS last_seen
            FROM user_event_scores_by_day
            WHERE profile_id = ?
            GROUP BY user_id
          ) last_seen ON users.id = last_seen.user_id
        )
      end

      joins
    end

    def trait_join(name)
      %(
        LEFT JOIN user_traits_with_values #{name}_trait
          ON users.id = #{name}_trait.user_id
         AND #{name}_trait.trait_name = '#{name}'
      )
    end

    def where
      where = []

      if @options[:segment_id]
        @args << @options[:segment_id]
        @args << @options[:profile_id]
        where << 'users.id IN (SELECT user_id FROM segment_current_users WHERE segment_id = ? AND profile_id = ?)'
      end

      where << 'score > 0' if @options[:active]

      user_id = @options[:user_id]
      if user_id.is_a?(Array)
        @args.concat(user_id)
        where << "users.id IN (#{Array.new(user_id.length) { '?' }.join(',')})"
      elsif user_id
        @args << user_id
        where << 'users.id = ?'
      else
        where << "users.id NOT IN (#{BLACKLISTED_USERS})"
        where << "users.id NOT IN (#{BLACKLISTED_GROUP_USERS})"
      end

      if @options[:matches]
        clauses = %w[
          name_trait.last_value
          email_trait.last_value
          users.tracking_id
        ].map do |field|
          @args << @options[:matches]
          "LOWER(#{field}) LIKE LOWER(CONCAT('%', ?, '%'))"
        end

        where << clauses.join(' OR ')
      end

      where
    end

    def order
      order = []

      field = @options[:order_by]
      if field
        raise 'invalid order by field' unless field.to_s =~ /^[a-z_]+$/

        field = 'LOWER(display_name)' if field == 'display_name'

        order << "#{field} #{@options[:desc] ? 'DESC' : ''}"
      end

      order << ['users.id']
      order
    end
  end
end
