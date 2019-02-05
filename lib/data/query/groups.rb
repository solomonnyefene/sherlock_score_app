module Query
  class Groups < ::Query::Query
    protected

    FIELDS_THAT_NEED_PROFILE = %i[
      segments
      overall_scored_events
      recently_scored_events
      scoring_profile_events
      event_count
    ].freeze

    FIELDS_THAT_NEED_USERS = %i[
      total_users
      profile_users
      new_users
      active_users
      active_users_yesterday
      active_user_percentage
      active_user_percentage_yesterday
      score
      score_yesterday
      score_last_period
      score_change
      total_score
      total_score_yesterday
      first_seen
      last_seen
    ].freeze

    def defaults
      {
        # Whether to filter out groups that aren't part of the profile. A group is part of the
        # profile if it has at least one non-blacklisted user that's part of the profile. If this
        # is false, groups outside the profile are included but have NULL scores
        profile_groups_only: false,

        # Only include active groups (with at least one active user)
        active: false,

        # Only include new groups (where all *profile* users are new within the specified lookback)
        new: false,
        new_lookback: 0,

        # Profile ID to use when fetching scores and other profile-scoped calculations (e.g. last_seen)
        profile_id: nil,

        # Only include groups that are part of this segment
        segment_id: nil,

        # Only include the following group(s). The value can be a single group ID or array of group IDs
        group_id: nil,

        # The trait to use when determining the group's name
        name_trait: nil,
        name_trait_scope: nil, # user/group

        # Whether to omit blacklisted users/groups
        respect_blacklist: true, # takes precedence over the following two flags
        respect_user_blacklist: true,
        respect_group_blacklist: true,

        # Only include groups that did the specified event, over the specified lookback.
        # Event occurrences from today are excluded if lookback > 0. If lookback is nil, all
        # event occurrences are considered
        event_id: nil,
        event_lookback: nil,

        # Match groups with a tracking ID or name that matches this search term
        matches: nil,

        # Only include groups that are present in the specified semijoin query
        semijoin: nil,

        # Only include groups who have an absolute score change >= min_score_change
        min_score_change: nil,

        # Lookback to use when calculating adoption rate
        adoption_lookback: nil,

        # Optional field to order by
        order_by: nil,
        desc: true,

        # Whether to secondary sort by group ID
        implicit_sort: true,

        # Optional pagination options
        limit: nil,
        offset: nil,

        # Fields to include in the output
        include: {
          id: true,
          tracking_id: false,
          name: false,
          total_users: false,
          profile_users: false,
          active_users: false,
          new_users: false,
          active_users_yesterday: false,
          active_user_percentage: false,
          active_user_percentage_yesterday: false,
          score: false,
          score_yesterday: false,
          score_last_period: false,
          score_change: false,
          total_score: false,
          total_score_yesterday: false,
          first_seen: false,
          last_seen: false,
          event_count: false,
          scoring_profile_events: false,
          overall_scored_events: false,
          recently_scored_events: false,
          segments: false,
          blacklisted: false
        }
      }
    end

    def check
      super

      if include?(*FIELDS_THAT_NEED_PROFILE) || options?(:segment_id)
        raise 'a profile ID is required' unless @options[:profile_id]
      end

      if include?(:name)
        raise 'missing name trait scope' unless @options[:name_trait_scope]
        scope = @options[:name_trait_scope] = @options[:name_trait_scope].to_sym
        raise 'invalid name trait scope' unless %i[user group].include?(scope)
      end

      if include?(:recently_scored_events)
        raise 'an adoption rate lookback is required' unless @options[:adoption_lookback]
      end

      order_by = @options[:order_by]
      raise 'invalid order by field' if order_by && order_by.to_s !~ /^[a-z_]+$/
    end

    def select
      select = []
      select << 'groups.id' if include?(:id)
      select << 'groups.tracking_id' if include?(:tracking_id)

      select << "#{name_field} AS name" if include?(:name)

      select << 'CAST(IFNULL(user_summary.total_users, 0) AS UNSIGNED) AS total_users' if include?(:total_users)
      select << 'CAST(IFNULL(user_summary.new_users, 0) AS UNSIGNED) AS new_users' if include?(:new_users)
      select << 'CAST(IFNULL(user_summary.profile_users, 0) AS UNSIGNED) AS profile_users' if include?(:profile_users)
      select << 'CAST(IFNULL(user_summary.active_users, 0) AS UNSIGNED) AS active_users' if include?(:active_users)
      select << 'CAST(IFNULL(user_summary.active_users_yesterday, 0) AS UNSIGNED) AS active_users_yesterday' if include?(:active_users_yesterday)

      select << 'IFNULL(user_summary.total_score, 0.0) AS total_score' if include?(:total_score)
      select << 'IFNULL(user_summary.total_score_yesterday, 0.0) AS total_score_yesterday' if include?(:total_score_yesterday)

      if include?(:active_user_percentage)
        # FIXME: is this correct? or should it be compared to total_users?
        select << "IFNULL(user_summary.active_users / user_summary.profile_users, 0.0) AS active_user_percentage"
      end
      if include?(:active_user_percentage_yesterday)
        # FIXME: is this correct? or should it be compared to total_users?
        select << "IFNULL(user_summary.active_users_yesterday / user_summary.profile_users, 0.0) AS active_user_percentage_yesterday"
      end

      select << 'IFNULL(user_summary.avg_score, 0.0) AS score' if include?(:score)
      select << 'IFNULL(user_summary.avg_score_yesterday, 0.0) AS score_yesterday' if include?(:score_yesterday)
      select << 'IFNULL(user_summary.avg_score_last_period, 0.0) AS score_last_period' if include?(:score_last_period)

      select << "#{score_change} AS score_change" if include?(:score_change)

      if include?(:first_seen)
        select << "IFNULL(#{tenure('created_at_trait.last_value')}, user_summary.first_seen) AS first_seen"
      end
      select << 'user_summary.last_seen' if include?(:last_seen)

      select << 'group_segments.segments' if include?(:segments)

      if include?(:event_count) && @options[:event_id]
        select << 'CAST(IFNULL(event_count.count, 0) AS UNSIGNED) AS event_count'
      end

      if include?(:scoring_profile_events)
        @args << @options[:profile_id]
        select << '(SELECT COUNT(*) FROM event_weights WHERE profile_id = ?) AS scoring_profile_events'
      end

      if include?(:overall_scored_events)
        select << 'CAST(IFNULL(overall_scored_events.count, 0) AS UNSIGNED) AS overall_scored_events'
      end

      if include?(:recently_scored_events)
        select << 'CAST(IFNULL(recently_scored_events.count, 0) AS UNSIGNED) AS recently_scored_events'
      end

      select << 'IFNULL(blacklisted_groups.group_id, FALSE) AS blacklisted' if include?(:blacklisted)

      select
    end

    def from
      'groups'
    end

    def joins
      joins = []

      if include?(*FIELDS_THAT_NEED_USERS) || options?(:active, :profile_groups_only,:min_score_change) || user_scoped_name?
        user_summary = UserSummary.new(
          profile_users_only: @options[:profile_groups_only],
          profile_id: @options[:profile_id],
          group_id: @options[:group_id],
          respect_blacklist: @options[:respect_blacklist],
          respect_user_blacklist: @options[:respect_user_blacklist],
          respect_group_blacklist: false, # handled elsewhere
          new_lookback: @options[:new_lookback],
          name_trait: @options[:name_trait],
          timezone: @options[:timezone],
          group_by: :group_id,
          include: {
            total_users: include?(:total_users),
            profile_users: include?(:profile_users) || options?(:profile_groups_only, :new),
            new_users: include?(:new_users) || @options[:new],
            active_users: include?(:active_users, :active_user_percentage) || @options[:active],
            active_users_yesterday: include?(:active_users_yesterday, :active_user_percentage_yesterday),
            name: user_scoped_name? && (include?(:name) || @options[:matches]),
            total_score: include?(:total_score),
            total_score_yesterday: include?(:total_score_yesterday),
            avg_score: include?(:score, :score_change) || @options[:min_score_change],
            avg_score_yesterday: include?(:score_yesterday, :score_change) || @options[:min_score_change],
            avg_score_last_period: include?(:score_last_period),
            first_seen: include?(:first_seen),
            last_seen: include?(:last_seen)
          }
        )

        @args.concat(user_summary.args)
        joins << "LEFT JOIN (#{user_summary.sql}) user_summary ON user_summary.group_id = groups.id"
      end

      if include?(:segments)
        @args << @options[:profile_id]
        joins << %(
          LEFT JOIN (
            SELECT group_id, GROUP_CONCAT(segment_id) AS segments
            FROM segment_current_groups
            WHERE profile_id = ?
              #{inline_group_filter}
            GROUP BY 1
          ) group_segments ON group_segments.group_id = groups.id
        )
      end

      if (include?(:name) || @options[:matches]) && !user_scoped_name?
        joins << trait_join(@options[:name_trait], as: :name_trait)
      end

      if include?(:first_seen)
        joins << trait_join('created_at', as: :created_at_trait)
      end

      if @options[:event_id]
        @args << @options[:profile_id]

        @args << @options[:event_id]
        event_lookback = @options[:event_lookback]

        if event_lookback
          @args << event_lookback
          joins << %(
            LEFT JOIN (
              SELECT group_id, SUM(count) AS count
              FROM user_event_counts_by_day
              INNER JOIN user_groups USING (user_id)
              INNER JOIN profile_users USING (user_id)
              WHERE profile_id = ?
                AND event_id = ?
                AND days_since_epoch >= #{today} - ?
                #{event_lookback.positive? ? "AND days_since_epoch < #{today}" : ''}
                #{inline_group_filter}
                #{inline_user_blacklist_antijoin}
              GROUP BY 1
            ) event_count ON event_count.group_id = groups.id
          )
        else
          joins << %(
            LEFT JOIN (
              SELECT group_id, SUM(count) AS count
              FROM user_event_counts_all_time
              INNER JOIN user_groups USING (user_id)
              INNER JOIN profile_users USING (user_id)
              WHERE profile_id = ?
                AND event_id = ?
                #{inline_group_filter}
                #{inline_user_blacklist_antijoin}
              GROUP BY 1
            ) event_count ON event_count.group_id = groups.id
          )
        end
      end

      if include?(:overall_scored_events)
        @args << @options[:profile_id]
        joins << %(
          LEFT JOIN (
            SELECT group_id, COUNT(DISTINCT event_id) AS count
            FROM user_event_counts_all_time
            INNER JOIN event_weights USING (event_id)
            INNER JOIN user_groups USING (user_id)
            WHERE profile_id = ?
              #{inline_group_filter}
              #{inline_user_blacklist_antijoin}
            GROUP BY 1
          ) overall_scored_events ON overall_scored_events.group_id = groups.id
        )
      end

      if include?(:recently_scored_events)
        @args << @options[:profile_id]
        @args << @options[:adoption_lookback]
        joins << %(
          LEFT JOIN (
            SELECT group_id, COUNT(DISTINCT event_id) AS count
            FROM user_event_counts_by_day
            INNER JOIN event_weights USING (event_id)
            INNER JOIN user_groups USING (user_id)
            WHERE profile_id = ?
              AND days_since_epoch >= #{today} - ?
              #{inline_group_filter}
              #{inline_user_blacklist_antijoin}
            GROUP BY 1
          ) recently_scored_events ON recently_scored_events.group_id = groups.id
        )
      end

      if (@options[:respect_blacklist] && @options[:respect_group_blacklist]) || include?(:blacklisted)
        joins << "LEFT JOIN (#{blacklisted_groups}) blacklisted_groups ON blacklisted_groups.group_id = groups.id"
      end

      joins
    end

    def where
      where = []

      where << "groups.id #{is_in(@options[:group_id])}" if @options[:group_id]

      if @options[:segment_id]
        @args << @options[:segment_id]
        @args << @options[:profile_id]
        where << 'groups.id IN (SELECT group_id FROM segment_current_groups WHERE segment_id = ? AND profile_id = ?)'
      end

      if @options[:matches]
        fields = %w[groups.tracking_id] + [name_field]
        clauses = fields.map do |field|
          @args << @options[:matches]
          "LOWER(#{field}) LIKE LOWER(CONCAT('%', ?, '%'))"
        end

        where << "(#{clauses.join(' OR ')})"
      end

      where << "groups.id IN (#{@options[:semijoin]})" if @options[:semijoin]

      if @options[:respect_blacklist] && @options[:respect_group_blacklist]
        where << 'NOT IFNULL(blacklisted_groups.group_id, FALSE)'
      end

      where << 'user_summary.active_users > 0' if @options[:active]
      where << 'user_summary.profile_users > 0' if @options[:profile_groups_only]

      if @options[:new]
        where << 'user_summary.new_users > 0'
        where << 'user_summary.new_users = user_summary.profile_users'
      end

      where << 'event_count.count > 0' if @options[:event_id]

      if @options[:min_score_change]
        @args << @options[:min_score_change]
        where << "ABS(#{score_change}) >= ?"
      end

      where
    end

    def order
      order = []

      field = @options[:order_by]
      if field
        order << "#{field} #{@options[:desc] ? 'DESC' : ''}"
      end

      order << ['groups.id'] if @options[:implicit_sort] && !single_group?
      order
    end

    private

    def single_group?
      @options[:group_id] && !@options[:group_id].is_a?(Array)
    end

    def user_scoped_name?
      include?(:name) && @options[:name_trait_scope] == :user
    end

    def name_field
      user_scoped_name? ? 'user_summary.name' : 'name_trait.last_value'
    end

    def score_change
      'IFNULL(user_summary.avg_score - user_summary.avg_score_yesterday, 0.0)'
    end

    def inline_user_blacklist_antijoin
      return unless @options[:respect_blacklist] && @options[:respect_user_blacklist]

      "AND user_id NOT IN (#{blacklisted_users})"
    end

    def inline_group_filter
      # this is a performance optimization for nested subqueries
      # if we're only after rows for a selection of groups, we can manually push down the group ID filter
      return unless @options[:group_id]

      "AND group_id #{is_in(@options[:group_id])}"
    end

    def trait_join(trait_name, as:)
      @args << trait_name
      "LEFT JOIN group_traits_with_values #{as} ON groups.id = #{as}.group_id AND #{as}.trait_name = ?"
    end
  end
end
