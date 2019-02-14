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

        # Lookback to use when counting events
        count_lookback: nil,

        # Match events with a name that matches this search term
        matches: nil,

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
          score: false,
          percentage_of_total_score: false
        }
      }
    end

    def check
      super

      if include?(:count, :person_count, :score, :percentage_of_total_score)
        raise 'missing count lookback' unless @options[:count_lookback]
      end

      if @options[:profile_only] || include?(:weight, :score, :percentage_of_total_score)
        raise 'missing profile_id' unless @options[:profile_id]
      end
    end

    def select
      select = []

      select << 'events.id' if include?(:id)
      select << 'events.name' if include?(:name)
      select << 'event_weights.weight' if include?(:weight)
      select << 'CAST(IFNULL(event_counts.count, 0) AS UNSIGNED) AS count' if include?(:count)
      select << 'IFNULL(event_counts.person_count, 0) AS person_count' if include?(:person_count)
      select << 'IFNULL(event_weights.weight * event_counts.count, 0.0) AS score' if include?(:score)

      if include?(:percentage_of_total_score)
        lookback = @options[:count_lookback].to_i
        exclude_today_filter = "AND days_since_epoch < #{today}" if lookback.positive?

        @args << @options[:profile_id]
        @args << lookback

        select << %(
          IFNULL(count * weight * 100 / (
            SELECT SUM(count * weight)
            FROM user_event_counts_by_day
            INNER JOIN profile_users USING (user_id)
            INNER JOIN event_weights USING (profile_id, event_id)
            WHERE profile_id = ?
              AND days_since_epoch >= #{today} - ?
              #{exclude_today_filter}
              AND user_id NOT IN (#{blacklisted_users})
              AND user_id NOT IN (#{blacklisted_group_users})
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

      if include?(:count, :person_count, :score, :percentage_of_total_score)
        lookback = @options[:count_lookback].to_i
        @args << lookback
        exclude_today_filter = "AND days_since_epoch < #{today}" if lookback.positive?

        joins << %(
          LEFT JOIN (
            SELECT
              event_id,
              #{include?(:person_count) ? 'COUNT(DISTINCT user_id) AS person_count,' : ''}
              SUM(count) AS count
            FROM user_event_counts_by_day
            WHERE days_since_epoch >= #{today} - ?
              #{exclude_today_filter}
              AND user_id NOT IN (#{blacklisted_users})
              AND user_id NOT IN (#{blacklisted_group_users})
            GROUP BY event_id
          ) event_counts ON event_counts.event_id = events.id
        )
      end

      joins
    end

    def where
      where = []

      where << 'event_weights.weight IS NOT NULL' if @options[:profile_only]

      where << "events.id #{is_in(@options[:event_id])}" if @options[:event_id]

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

    def single_event?
      @options[:event_id] && !@options[:event_id].is_a?(Array)
    end
  end
end
