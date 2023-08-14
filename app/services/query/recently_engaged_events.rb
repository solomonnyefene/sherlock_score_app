module Query
  # Public: Generate a query to retrieve the events triggered by
  #         any users who had a increase in their score of at least
  #         0.1 during the current period.
  class RecentlyEngagedEvents
    # Public: Create an instance of this SQL factory class.
    #
    # profile_id - Integer for the ID of the scoring profile we are using
    #              to measure the events for.
    #
    # Returns RecentlyEngagedEvents
    def initialize(profile_id:)
      self.args = []
      self.profile_id = profile_id
    end

    def sql
      [select, from, group_by].join(" ")
    end

    attr_reader :args

    private

      attr_accessor :profile_id
      attr_writer :args

      def select
        %[SELECT
        GROUP_CONCAT(name ORDER BY scored_weight DESC, name ASC) recently_engaged_events,
        group_id]
      end

      def from
        args << thirty_days_ago
        args << profile_id
        %[FROM (
        SELECT name, group_id, (SUM(count) * weight) scored_weight
        FROM user_event_counts_by_day
          INNER JOIN events ON event_id = events.id
          INNER JOIN user_groups USING (user_id)
          INNER JOIN event_weights USING (event_id)
          INNER JOIN user_calculations USING (user_id)
        WHERE days_since_epoch >= ?
          AND event_weights.profile_id = ?
          AND score_change >= 0.1
        GROUP BY group_id, name, weight
        LIMIT 5
      ) engaged_events]
      end

      def group_by
        %(GROUP BY group_id)
      end

      def thirty_days_ago
        @thirty_days_ago ||= (Time.zone.now.to_i / 86_400) - 30
      end
  end
end
