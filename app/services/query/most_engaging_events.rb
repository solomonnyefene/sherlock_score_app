module Query
  # Public: Generate a query to retrieve the most engaging events
  #         triggered by all users within a given account in the
  #         current scoring period.
  class MostEngagingEvents
    # Public: Create an instance of this SQL factory class.
    #
    # lookback   - Integer for the number of days that the scoring period
    #              is defined for.
    # not_used   - Boolean that determines if we display the most engaging
    #              events used or not used.
    # profile_id - Integer for the ID of the scoring profile we are using
    #              to measure the events for.
    # scope      - Symbol for the scope to use when querying for results,
    #              either :group or :user.
    #
    # Returns MostEngagingEvents
    def initialize(lookback:, not_used: false, profile_id:, scope: :group)
      self.args = []
      self.lookback = lookback
      self.not_used = not_used
      self.profile_id = profile_id
      self.scope = scope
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

      attr_accessor :lookback, :not_used, :profile_id, :scope
      attr_writer :args

      def select
        %[SELECT
        GROUP_CONCAT(
          name ORDER BY scored_weight DESC, name ASC
        ) most_engaging_events_#{'not_' if not_used}used,
        #{scope}_id]
      end

      def from
        %[FROM (#{not_used ? events_not_used : events_used}) names]
      end

      def group_by
        %(GROUP BY #{scope}_id)
      end

      def current_period_start
        today - (lookback - 1)
      end

      def current_period_end
        today
      end

      def today
        @today ||= Time.zone.now.to_i / 86_400
      end

      def events_used
        args << current_period_start
        args << current_period_end
        args << profile_id
        %[SELECT name, (SUM(count) * weight) AS scored_weight, #{scope}_id
        FROM event_weights
          INNER JOIN events ON events.id = event_id
          INNER JOIN user_event_counts_by_day USING (event_id)
          INNER JOIN user_groups USING (user_id)
        WHERE days_since_epoch BETWEEN ? AND ?
          AND profile_id = ?
        GROUP BY #{scope}_id, name, weight]
      end

      def events_not_used
        args << profile_id
        %[SELECT name, #{scope}_id, weight scored_weight
        FROM event_weights
          INNER JOIN events ON events.id = event_id
          INNER JOIN profile_users USING (profile_id)
          INNER JOIN user_groups USING (user_id)
        WHERE profile_id = ?
          AND name NOT IN (
            SELECT name
            FROM (#{events_used}) used
            WHERE #{scope}_id = user_groups.#{scope}_id
          )
        GROUP BY #{scope}_id, name, weight]
      end
  end
end
