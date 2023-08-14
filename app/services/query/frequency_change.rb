module Query
  class FrequencyChange < ::Query::Query
    private

      def defaults
        {
          group_id: nil,
          lookback: 7,
          profile_id: nil,
          user_id: nil
        }
      end

      def select
        [
          "IFNULL(events_by_user.days_active, 0) AS days_active",
          "IFNULL(previous.days_active, 0) AS previous_days_active",
          "IFNULL(((events_by_user.days_active - previous.days_active) / previous.days_active) * 100, 0) AS changed"
        ]
      end

      def from
        events_by_user(from: (today - lookback), to: today)
      end

      def joins
        conditions = []
        conditions <<
          "LEFT JOIN " +
          events_by_user(
            from: (today - lookback - lookback),
            name: :previous,
            to: (today - lookback - 1)
          ) +
          " USING (profile_id)"
        conditions
      end

      def events_by_user(from:, name: "events_by_user", to:)
        @args << profile_id
        @args << from
        @args << to
        @args << group_id if group_id?
        @args << user_id if user_id?
        %[(
        SELECT
          COUNT(DISTINCT #{today} - days_since_epoch) days_active,
          profile_id
        FROM user_event_counts_by_day
          INNER JOIN profile_users USING (user_id)
          LEFT JOIN user_groups USING (user_id)
        WHERE profile_id = ?
          AND (
            user_id NOT IN (#{blacklisted_users})
            AND group_id IS NULL OR group_id NOT IN (#{blacklisted_groups})
          )
          AND days_since_epoch BETWEEN ? AND ?
          #{'AND group_id = ?' if group_id?}
          #{'AND user_id = ?' if user_id?}
        GROUP BY profile_id
      ) #{name}]
      end

      def group_id?
        !user_id? && group_id.present?
      end

      def group_id
        @options[:group_id]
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
