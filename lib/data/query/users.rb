module Query
  class Users < Query::Query
    def defaults
      {}
    end

    def select
      [
        'users.id',
        'score',
        'score_yesterday',
        'score_last_period',
        'score_change',
        "#{tenure_expr('first_seen.last_value')} AS first_seen",
        'last_seen.last_seen AS last_seen',
        'name.last_value AS name',
        'email.last_value AS email',
        'users.tracking_id',
        'COALESCE(name.last_value, email.last_value, users.tracking_id) AS display_name'
      ]
    end

    def from
      'users'
    end

    def joins
      joins = [
        'INNER JOIN profile_users ON users.id = profile_users.user_id',
        'LEFT JOIN user_calculations USING (user_id, profile_id)',
        'LEFT JOIN user_traits_with_values name ON users.id = name.user_id AND name.trait_name = "name"',
        'LEFT JOIN user_traits_with_values email ON users.id = email.user_id AND email.trait_name = "email"',
        "LEFT JOIN user_traits_with_values first_seen ON users.id = first_seen.user_id AND first_seen.trait_name = '#{CREATED_AT_TRAIT}'"
      ]

      if @options[:group_id]
        @args << @options[:group_id]
        joins << %(
          INNER JOIN user_groups
          ON user_groups.user_id = users.id
          AND user_groups.group_id = ?
        )
      end

      @args << @options[:profile_id]
      joins << %(
        LEFT JOIN (
          SELECT user_id, #{last_active_expr} AS last_seen
          FROM user_event_scores_by_day
          WHERE profile_id = ?
          GROUP BY user_id
        ) last_seen ON users.id = last_seen.user_id
      )

      joins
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

      where
    end

    def order
      order = []

      if @options[:order_by]
        # FIXME: the field needs to be escaped
        order << "#{@options[:order_by]} #{@options[:desc] ? 'DESC' : ''}"
      end

      order << ['users.id']
      order
    end
  end
end
