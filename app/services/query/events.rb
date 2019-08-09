module Query
  class Events < ::Query::Query
    FIELDS_THAT_NEED_PROFILE = %i[
      avg_group_score
      avg_user_score
      group_segment
      percentage_of_total_score
      score
      user_segment
      weight
    ].freeze

    FIELDS_THAT_NEED_COUNTS = %i[
      avg_times_per_group
      avg_times_per_user
      count
      group_count
      percentage_of_total_score
      score
      user_count
    ].freeze

    FIELDS_THAT_NEED_USERS = %i[
      avg_user_score
    ].freeze

    FIELDS_THAT_NEED_GROUPS = %i[
      avg_group_score
    ].freeze

    protected

    def defaults
      {
        # Only count events from active users
        active_users: nil,

        # Only include the following event(s). The value can be a single event ID or array of event IDs
        event_id: nil,

        # Only count events from the following group(s). The value can be a single group ID or array of group IDs
        group_id: nil,

        # Only count events from groups that are part of the following segments (by ID)
        group_segment: nil,

        # Whether to secondary sort by event ID
        implicit_sort: true,

        # Optional pagination options
        limit: nil, offset: nil,

        # Lookback to use when counting events, or -1 to count over all time
        lookback: -1,

        # Match events with a name that matches this search term
        matches: nil,

        # Omit events with a non-zero count
        nonzero_count_only: false,

        # Whether to filter out events that *are* part of the profile
        non_profile_only: false,

        # Optional field to order by
        order_by: nil, desc: true,

        # Whether to filter out events that aren't part of the profile
        profile_only: false,

        # Profile ID to use when fetching event weights
        profile_id: nil,

        # Whether to omit blacklisted users/groups
        respect_blacklist: true, # takes precedence over the following two flags
        respect_group_blacklist: true,
        respect_user_blacklist: true,

        # Only count events from the following user(s). The value can be a single user ID or array of user IDs
        user_id: nil,

        # Only count events from users that are part of the following segments (by ID)
        user_segment: nil,

        # Fields to include in the output
        include: {
          avg_group_score: false,
          avg_times_per_group: false,
          avg_times_per_user: false,
          avg_user_score: false,
          count: false,
          group_count: false,
          id: true,
          name: false,
          percentage_of_total_score: false,
          score: false,
          user_count: false,
          weight: false
        }
      }
    end

    def check
      super

      if include?(*FIELDS_THAT_NEED_COUNTS) || @options[:nonzero_count_only]
        raise 'missing count lookback' unless @options[:lookback]

        @options[:lookback] = @options[:lookback].to_i
      end

      if include?(*FIELDS_THAT_NEED_PROFILE) || options?(:profile_only, :non_profile_only, :nonzero_count_only)
        raise 'a profile ID is required' unless @options[:profile_id]
      end
    end

    def select
      select = []

      select << 'events.id' if include?(:id)
      select << 'events.name' if include?(:name)
      select << 'IFNULL(event_weights.weight, 0.0) AS weight' if include?(:weight)
      select << 'CAST(IFNULL(user_event_metrics.count, 0) AS UNSIGNED) AS count' if include?(:count)
      select << 'IFNULL(user_event_metrics.user_count, 0) AS user_count' if include?(:user_count)
      select << 'IFNULL(user_event_metrics.group_count, 0) AS group_count' if include?(:group_count)
      select << 'IFNULL(event_weights.weight * user_event_metrics.count, 0.0) AS score' if include?(:score)

      if include?(:avg_times_per_user)
        select << 'IFNULL(user_event_metrics.count / user_event_metrics.user_count, 0.0) AS avg_times_per_user'
      end
      if include?(:avg_times_per_group)
        select << 'IFNULL(user_event_metrics.count / user_event_metrics.group_count, 0.0) AS avg_times_per_group'
      end

      if include?(:percentage_of_total_score)
        select << %(
          IFNULL((count * weight * 100 / (
            SELECT SUM(count * weight)
            FROM (#{user_event_metrics_source}) user_event_metrics_source
            INNER JOIN event_weights USING (event_id)
            WHERE profile_id = ?
          ) / 100), 0.0) AS percentage_of_total_score
        )
        @args << @options[:profile_id]
      end

      select << 'IFNULL(user_event_metrics.avg_user_score, 0.0) AS avg_user_score' if include?(:avg_user_score)
      select << 'IFNULL(group_event_metrics.avg_group_score, 0.0) AS avg_group_score' if include?(:avg_group_score)

      select
    end

    def from
      'events'
    end

    def joins
      joins = []

      if include?(:weight, :score) || options?(:profile_only, :non_profile_only)
        @args << @options[:profile_id]
        joins << 'LEFT JOIN event_weights ON event_weights.event_id = events.id AND event_weights.profile_id = ?'
      end

      if include?(*FIELDS_THAT_NEED_COUNTS) || include?(*FIELDS_THAT_NEED_USERS) || @options[:nonzero_count_only]
        joins << %(
          LEFT JOIN (
            SELECT
              event_id,
              SUM(count) AS count
              #{include?(:user_count, :avg_times_per_user) ? ', COUNT(*) AS user_count' : ''}
              #{include?(:group_count, :avg_times_per_group) ? ', COUNT(DISTINCT group_id) AS group_count' : ''}
              #{include?(:avg_user_score) ? ', AVG(score) AS avg_user_score' : ''}
            FROM (#{user_event_metrics_source}) user_event_metrics_source
            GROUP BY 1
          ) user_event_metrics ON user_event_metrics.event_id = events.id
        )
      end

      if include?(*FIELDS_THAT_NEED_GROUPS)
        joins << %(
          LEFT JOIN (
            SELECT
              event_id
              #{include?(:avg_group_score) ? ', AVG(score) AS avg_group_score' : ''}
            FROM (#{group_event_metrics_source}) group_event_metrics_source
            GROUP BY 1
          ) group_event_metrics ON group_event_metrics.event_id = events.id
        )
      end

      joins
    end

    def user_event_metrics_source
      user_query = Users.new(
        profile_id: @options[:profile_id],
        timezone: @options[:timezone],
        respect_blacklist: false,
        implicit_sort: false,
        include: {
          id: true,
          score: include?(:avg_user_score),
          active: @options[:active_users]
        }
      )

      %(
        SELECT *
        FROM (
          SELECT event_id, user_id, SUM(count) AS count
          FROM #{counts_table}
          #{@options[:profile_id] ? 'INNER JOIN profile_users USING (user_id)' : ''}
          WHERE 1=1
            #{profile_filter}
            #{lookback_filter}
            #{user_filter}
            #{user_segment_filter}
            #{event_filter}
          GROUP BY 1, 2
        ) event_counts
        LEFT JOIN (
          #{@args.concat(user_query.args); user_query.sql}
        ) user_list ON user_list.id = user_id
        LEFT JOIN user_groups USING (user_id)
        WHERE 1=1
          #{@options[:active_users] ? 'AND active = 1' : ''}
          #{group_filter}
          #{group_segment_filter}
      )
    end

    def group_event_metrics_source
      group_query = Groups.new(
        profile_id: @options[:profile_id],
        timezone: @options[:timezone],
        respect_blacklist: false,
        implicit_sort: false,
        include: {
          id: true,
          score: include?(:avg_group_score)
        }
      )

      %(
        SELECT *
        FROM (
          SELECT event_id, group_id
          FROM #{counts_table}
          #{@options[:profile_id] ? 'INNER JOIN profile_users USING (user_id)' : ''}
          INNER JOIN user_groups USING (user_id)
          WHERE 1=1
            #{profile_filter}
            #{lookback_filter}
            #{user_filter}
            #{user_segment_filter}
            #{group_filter}
            #{group_segment_filter}
            #{event_filter}
          GROUP BY 1, 2
        ) groups_by_event
        LEFT JOIN (
          #{@args.concat(group_query.args); group_query.sql}
        ) group_calculations ON group_calculations.id = group_id
      )
    end

    def where
      where = []

      where << 'event_weights.weight IS NOT NULL' if @options[:profile_only]
      where << 'event_weights.weight IS NULL' if @options[:non_profile_only]

      where << "events.id #{is_in(@options[:event_id])}" if @options[:event_id]

      where << 'user_event_metrics.count > 0' if @options[:nonzero_count_only]

      if @options[:matches]
        @args << @options[:matches]
        where << "LOWER(name) LIKE LOWER(CONCAT('%', ?, '%'))"
      end

      where
    end

    def order
      order = []

      field = @options[:order_by]
      if field
        order << "#{field} #{@options[:desc] ? 'DESC' : ''}"
      end

      order << ['events.id'] if @options[:implicit_sort] && !single_event?
      order
    end

    private

    def all_time?
      @options[:lookback] == -1
    end

    def counts_table
      all_time? ? 'user_event_counts_all_time' : 'user_event_counts_by_day'
    end

    def event_filter
      return unless @options[:event_id]

      "AND event_id #{is_in(@options[:event_id])}"
    end

    def group_filter
      if @options[:group_id]
        "AND group_id #{is_in(@options[:group_id])}"
      elsif @options[:respect_blacklist] && @options[:respect_group_blacklist]
        "AND (group_id IS NULL OR group_id NOT IN (#{blacklisted_groups}))"
      end
    end

    def group_segment_filter
      return unless @options[:group_segment]

      @args << @options[:group_segment]
      @args << @options[:profile_id]
      %(
        AND group_id IN (
          SELECT group_id
          FROM segment_current_groups
          WHERE segment_id = ?
            AND profile_id = ?
        )
      )
    end

    def lookback_filter
      return if all_time?

      if @options[:lookback] == 0
        "AND days_since_epoch = #{today}"
      else
        @args << @options[:lookback]
        "AND days_since_epoch >= #{today} - ?"
      end
    end

    def profile_filter
      return unless @options[:profile_id]

      @args << @options[:profile_id]
      'AND profile_id = ?'
    end

    def single_event?
      @options[:event_id] && !@options[:event_id].is_a?(Array)
    end

    def user_filter
      if @options[:user_id]
        "AND user_id #{is_in(@options[:user_id])}"
      elsif @options[:respect_blacklist] && @options[:respect_user_blacklist]
        "AND user_id NOT IN (#{blacklisted_users})"
      end
    end

    def user_segment_filter
      return unless @options[:user_segment]

      @args << @options[:user_segment]
      @args << @options[:profile_id]
      %(
        AND user_id IN (
          SELECT user_id
          FROM segment_current_users
          WHERE segment_id = ?
            AND profile_id = ?
        )
      )
    end
  end
end
