module Query
  class FrequencyOverTime < ::Query::Query
    private

      def defaults
        {
          days_ago: 7,
          group_id: nil,
          include_user_details: false,
          lookback: 7,
          profile_id: nil,
          user_id: nil
        }
      end

      def select
        fields = [
          "days_ago",
          events_by_user(
            from: today - days_ago - lookback,
            lookback: lookback,
            name: :count,
            select: "IFNULL(COUNT(DISTINCT user_event_counts_by_day.user_id), 0)",
            to: today
          ),
          events_by_user(
            from: today - days_ago - lookback,
            lookback: lookback,
            name: :days_active,
            select: "COUNT(DISTINCT days_since_epoch)",
            to: today
          )
        ]
        if include_user_details?
          fields << [
            events_by_user(
              from: today - days_ago - lookback,
              lookback: lookback,
              name: :emails,
              select: "GROUP_CONCAT(DISTINCT email.value)",
              to: today
            ),
            events_by_user(
              from: today - days_ago - lookback,
              lookback: lookback,
              name: :user_ids,
              select: "GROUP_CONCAT(DISTINCT user_event_counts_by_day.user_id ORDER BY user_event_counts_by_day.user_id)",
              to: today
            )
          ]
        end
        fields
      end

      def from
        days_in_period(days_ago: days_ago)
      end

      def where
        ["days_ago <= #{days_ago}"]
      end

      def group
        %w[days_ago]
      end

      def order
        %w[days_ago]
      end

      def days_in_period(days_ago:)
        days = Array.new(days_ago + lookback) do |day|
          %(SELECT #{day} days_ago)
        end

        %[(#{days.join(' UNION ALL ')}) days]
      end

      def events_by_user(from:, lookback:, name: "events_by_user", select:, to:)
        @args << profile_id
        @args << from
        @args << to
        @args << group_id if group_id?
        @args << user_id if user_id?
        %[(
        SELECT #{select}
        FROM user_event_counts_by_day
          INNER JOIN profile_users USING (user_id)
          LEFT JOIN user_groups USING (user_id)
          #{"LEFT JOIN users ON users.id = user_id #{trait_join(:user, :email, as: :email)}" if include_user_details?}
        WHERE profile_id = ?
          AND user_event_counts_by_day.user_id NOT IN (#{blacklisted_users})
          AND (group_id IS NULL OR group_id NOT IN (#{blacklisted_groups}))
          AND days_since_epoch BETWEEN ? AND ?
          #{'AND group_id = ?' if group_id?}
          #{'AND user_event_counts_by_day.user_id = ?' if user_id?}
          AND #{today} - days_since_epoch - days_ago BETWEEN 0 AND #{lookback}
      ) #{name}]
      end

      def days_ago
        @options[:days_ago]
      end

      def group_id
        @options[:group_id]
      end

      def group_id?
        !user_id? && group_id.present?
      end

      def include_user_details?
        @options[:include_user_details]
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
