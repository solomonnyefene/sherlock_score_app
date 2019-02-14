module Query
  class Events < ::Query::Query
    protected

    def defaults
      {
        # Whether to filter out events that aren't part of the profile
        profile_only: false,

        # Profile ID to use when fetching event weights
        profile_id: nil,

        # Only include the following event(s). The value can be a single event ID or array of event IDs
        event_id: nil,

        # Lookback to use when counting events, or -1 to count over all time
        lookback: nil,

        # Only count events from the following user(s). The value can be a single user ID or array of user IDs
        user_id: nil,

        # Match events with a name that matches this search term
        matches: nil,

        # Omit events with a non-zero count
        nonzero_count_only: false,

        # Optional field to order by
        order_by: nil,
        desc: true,

        # Whether to secondary sort by event ID
        implicit_sort: true,

        # Optional pagination options
        limit: nil,
        offset: nil,

        # Fields to include in the output
        include: {
          id: true,
          name: false,
          weight: false,
          count: false,
          person_count: false,
          avg_times_per_user: false,
          score: false,
          percentage_of_total_score: false
        }
      }
    end

    def check
      super

      if include?(:count, :person_count, :avg_times_per_user, :score, :percentage_of_total_score) || @options[:nonzero_count_only]
        raise 'missing count lookback' unless @options[:lookback]

        @options[:lookback] = @options[:lookback].to_i
      end

      if @options[:profile_only] || include?(:weight, :score, :percentage_of_total_score, :person_count, :avg_times_per_user)
        raise 'missing profile_id' unless @options[:profile_id]
      end
    end

    def select
      select = []

      select << 'events.id' if include?(:id)
      select << 'events.name' if include?(:name)
      select << 'IFNULL(event_weights.weight, 0.0) AS weight' if include?(:weight)
      select << 'CAST(IFNULL(event_counts.count, 0) AS UNSIGNED) AS count' if include?(:count)
      select << 'IFNULL(event_counts.person_count, 0) AS person_count' if include?(:person_count)
      select << 'IFNULL(event_weights.weight * event_counts.count, 0.0) AS score' if include?(:score)

      if include?(:avg_times_per_user)
        select << 'IFNULL(event_counts.count / event_counts.person_count, 0.0) AS avg_times_per_user'
      end

      if include?(:percentage_of_total_score)
        @args << @options[:profile_id]
        select << %(
          IFNULL(count * weight * 100 / (
            SELECT SUM(count * weight)
            FROM #{counts_table}
            INNER JOIN profile_users USING (user_id)
            INNER JOIN event_weights USING (profile_id, event_id)
            WHERE profile_id = ?
              #{lookback_filter}
              #{user_filter}
              #{event_filter}
          ), 0.0) AS percentage_of_total_score
        )
      end

      select
    end

    def from
      'events'
    end

    def joins
      joins = []

      if include?(:weight, :score)
        @args << @options[:profile_id]
        joins << 'LEFT JOIN event_weights ON event_weights.event_id = events.id AND event_weights.profile_id = ?'
      end

      if include?(:count, :person_count, :avg_times_per_user, :score, :percentage_of_total_score) || @options[:nonzero_count_only]
        joins << if include?(:person_count, :avg_times_per_user)
                   @args << @options[:profile_id]
                   %(
                     LEFT JOIN (
                       SELECT
                         event_id,
                         COUNT(DISTINCT user_id) AS person_count,
                         SUM(count) AS count
                       FROM #{counts_table}
                       INNER JOIN profile_users USING (user_id)
                       WHERE profile_id = ?
                         #{lookback_filter}
                         #{user_filter}
                         #{event_filter}
                       GROUP BY event_id
                     ) event_counts ON event_counts.event_id = events.id
                   )
                  else
                    %(
                     LEFT JOIN (
                       SELECT
                         event_id,
                         SUM(count) AS count
                       FROM #{counts_table}
                       INNER JOIN profile_users USING (user_id)
                       WHERE 1=1
                         #{lookback_filter}
                         #{user_filter}
                         #{event_filter}
                       GROUP BY event_id
                     ) event_counts ON event_counts.event_id = events.id
                   )
                  end
      end

      joins
    end

    def where
      where = []

      where << 'event_weights.weight IS NOT NULL' if @options[:profile_only]

      where << "events.id #{is_in(@options[:event_id])}" if @options[:event_id]

      where << 'event_counts.count > 0' if @options[:nonzero_count_only]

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

    def user_filter
      if @options[:user_id]
        "AND user_id #{is_in(@options[:user_id])}"
      else
        %(
          AND user_id NOT IN (#{blacklisted_users})
          AND user_id NOT IN (#{blacklisted_group_users})
        )
      end
    end

    def all_time?
      @options[:lookback] == -1
    end

    def counts_table
      all_time? ? 'user_event_counts_all_time' : 'user_event_counts_by_day'
    end

    def lookback_filter
      return if all_time?

      if @options[:lookback] == 0
        "AND days_since_epoch = #{today}"
      else
        @args << @options[:lookback]
        "AND days_since_epoch >= #{today} - ? AND days_since_epoch < #{today}"
      end
    end

    def event_filter
      return unless @options[:event_id]

      "AND event_id #{is_in(@options[:event_id])}"
    end

    def single_event?
      @options[:event_id] && !@options[:event_id].is_a?(Array)
    end
  end
end
