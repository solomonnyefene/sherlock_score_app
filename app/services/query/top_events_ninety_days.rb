module Query
  # Public: Generate a query to retrieve the top events triggered by
  #         all users within a given account over the last 90 days.
  class TopEventsNinetyDays
    # Public: Create an instance of this SQL factory class.
    #
    # profile_id - Integer for the ID of the scoring profile we are using
    #              to measure the events for.
    #
    # Returns TopEventsNinetyDays
    def initialize(profile_id:)
      self.args = [profile_id]
    end

    # Public: Generate the SQL required to return a list of events
    #         filtered by usage over the last 90 days for a given
    #         account.
    #
    # Returns String
    def sql
      [select, from, group_by].join(" ")
    end

    attr_reader :args

    private

      attr_writer :args

      def select
        %[SELECT
        GROUP_CONCAT(name ORDER BY scored_weight DESC, name ASC) top_events_90_days,
        group_id]
      end

      def from
        %[FROM (
        SELECT name, (SUM(count) * weight) AS scored_weight, group_id
        FROM user_event_counts_by_day
          INNER JOIN profile_users USING (user_id)
          INNER JOIN user_groups USING (user_id)
          INNER JOIN events ON event_id = events.id
          INNER JOIN event_weights USING (event_id)
        WHERE days_since_epoch >= #{ninety_days_ago}
          AND event_weights.profile_id = ?
        GROUP BY group_id, name, weight
      ) grouped_names]
      end

      def group_by
        %(GROUP BY group_id)
      end

      def ninety_days_ago
        (Time.zone.now.to_i / 86_400) - 90
      end
  end
end
