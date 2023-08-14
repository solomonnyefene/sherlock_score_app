module Query
  # Public: Calculate the adoption rate of all events for a profile
  #         during a lookback period.
  #
  #         The adoption rate is calculated as the percentage of
  #         unique scored events that have been triggered during the
  #         lookback period from that day.
  #
  #         This is a rolling window.
  class AdoptionOverTime < ::Query::Query
    private

      def defaults
        {
          days_ago: 7,
          events: [],
          group_id: nil,
          profile_id: nil,
          lookback: 7,
          user_id: nil
        }
      end

      def select
        [
          "days_ago",
          events_by_user(from: today - days_ago - lookback, lookback: lookback, name: "adoption_rate", to: today)
        ]
      end

      def from
        days_in_period(days_ago: days_ago)
      end

      def where
        conditions = []
        conditions << "days_ago <= #{days_ago}"
        conditions
      end

      def days_in_period(days_ago:)
        days = Array.new(days_ago + lookback + 1) do |day|
          %(SELECT #{day} days_ago)
        end

        %[(#{days.join(' UNION ALL ')}) days]
      end

      def events_by_user(from:, lookback:, name: "events_by_user", to:)
        @args << profile_id
        @args << from
        @args << to
        @args.concat(event_names)
        @args << group_id if group_id?
        @args << user_id if user_id?
        %[(
        SELECT
          CAST(IFNULL((COUNT(DISTINCT event_id) / #{scored_events_count}) * 100, 0) AS UNSIGNED) adoption
        FROM user_event_counts_by_day
          INNER JOIN profile_users USING (user_id)
          LEFT JOIN user_groups USING (user_id)
          LEFT JOIN events ON events.id = event_id
        WHERE profile_id = ?
          AND (
            user_id NOT IN (#{blacklisted_users})
            AND group_id IS NULL OR group_id NOT IN (#{blacklisted_groups})
          )
          AND days_since_epoch BETWEEN ? AND ?
          AND events.name IN (#{Array.new(scored_events_count) { '?' }.join(', ')})
          #{'AND group_id = ?' if group_id?}
          #{'AND user_id = ?' if user_id?}
          AND #{today} - days_since_epoch - days_ago BETWEEN 0 AND #{lookback}
      ) #{name}]
      end

      def days_ago
        @options[:days_ago]
      end

      def event_names
        @options[:events]
      end

      def group_id
        @options[:group_id]
      end

      def group_id?
        !user_id? && group_id.present?
      end

      def scored_events_count
        @options[:events].size
      end

      def lookback
        @options[:lookback] - 1
      end

      def profile_id
        @options[:profile_id]
      end

      def user_id
        @options[:user_id]
      end

      def user_id?
        user_id.present?
      end
  end
end
