module Query
  # Public: A query to calculate a list of events with a change in
  #         usage of at least 30%.
  class EventUsage
    # Public: Create an instance of this SQL factory class.
    #
    # direction  - Symbol for the direction of the usage change, either
    #              :decreased or :increased.
    # lookback   - Integer for the lookback of the scoring period.
    # profile_id - Integer for the ID of the scoring profile we are using
    #              to measure the event usage for.
    #
    # Returns EventUsage
    def initialize(direction:, lookback:, profile_id:)
      self.args = []
      self.direction = direction.to_sym
      self.lookback = lookback
      self.profile_id = profile_id
    end

    # Public: Generate the SQL required to return a list of events
    #         filtered by usage change for a given account.
    #
    # Returns String
    def sql
      [select, from, where, group_by].join(" ")
    end

    attr_reader :args

    private

      attr_accessor :direction, :lookback, :profile_id
      attr_writer :args

      def decreased?
        direction == :decreased
      end

      def select
        "SELECT
          GROUP_CONCAT(
            name ORDER BY movement #{decreased? ? 'ASC' : 'DESC'}, name
          ) AS event_usage_#{direction},
          group_id"
      end

      def from
        "FROM (SELECT
          IF(
            IFNULL(previous.total, 0) = 0 AND current.total > 0,
            1,
            IF(
              IFNULL(current.total, 0) = 0 AND previous.total > 0,
              -1,
              (current.total - previous.total) / previous.total
            )
          ) AS movement,
          IFNULL(current.name, previous.name) name,
          IFNULL(current.group_id, previous.group_id) group_id
        FROM (
          #{
        events_between(
          finish: current_period_end,
          profile_id: profile_id,
          start: current_period_start
        )
      }
        ) AS current
        #{decreased? ? 'RIGHT' : 'LEFT'} JOIN (
          #{
        events_between(
          finish: previous_period_end,
          profile_id: profile_id,
          start: previous_period_start
        )
      }
        ) AS previous USING (group_id, name)
      ) event_usage"
      end

      def where
        "WHERE movement IS NOT NULL AND movement #{decreased? ? '< -' : '> '}0.3"
      end

      def group_by
        "GROUP BY group_id"
      end

      def current_period_start
        today - (lookback - 1)
      end

      def current_period_end
        today
      end

      def events_between(finish:, profile_id:, start:)
        args.concat([profile_id, start, finish])

        'SELECT IFNULL(sum(count), 0) total, name, group_id
          FROM user_event_counts_by_day
            INNER JOIN profile_users USING (user_id)
            INNER JOIN user_groups USING (user_id)
            LEFT JOIN events ON event_id = events.id
          WHERE profile_id = ?
            AND days_since_epoch between ? and ?
          GROUP BY group_id, name
          ORDER BY 1'
      end

      def previous_period_start
        today - lookback - (lookback - 1)
      end

      def previous_period_end
        today - lookback
      end

      def today
        Time.zone.now.to_i / 86_400
      end
  end
end
