# The user score refresher is responsible for calculating and caching group scores
#
# See score.rb and user_scores.rb for more information.
#
module Refreshers
  class GroupScore < Refreshers::Score
    def refresh
      Logging::ApiLogger.log(channel: "Refreshers::GroupScore", direction: "up", payload: "Refreshers::GroupScore complete score_ids=#{@score.id}", response_code: "Starting #{Time.now}", account_id: nil, score_id: @score.id,  response: "")

      add_event_usage(:decreased) if slow_queries?
      add_event_usage(:increased) if slow_queries?
      add_top_events_90_days if slow_queries?
      super
      Logging::ApiLogger.log(channel: "Refreshers::GroupScore", direction: "up", payload: "Refreshers::GroupScore complete score_ids=#{@score.id}", response_code: "Ending #{Time.now}", account_id: nil, score_id: @score.id,  response: "")
    end

    def scope
      "group"
    end

    private

      attr_accessor :score

      def add_event_usage(direction)
        args = [score.id]
        @connection.query(%[
        INSERT INTO group_calculations (
          profile_id,
          group_id,
          event_usage_#{direction}
        )
        SELECT
          ?,
          groups.id AS group_id,
          event_usage_#{direction}
        FROM `groups`
          LEFT JOIN #{event_usage(direction, args)} ON event_usage_#{direction}.group_id = groups.id
        ON DUPLICATE KEY UPDATE
          event_usage_#{direction} = VALUES(event_usage_#{direction})
      ], *args)
      end

      def event_usage(direction = :decreased, args = [])
        query = Query::EventUsage.new(
          direction: direction,
          lookback: score.lookback,
          profile_id: score.id
        )
        sql = query.sql
        args.concat(query.args)
        %[(#{sql}) AS event_usage_#{direction}]
      end

      def add_top_events_90_days
        args = [score.id]
        @connection.query(%[
        INSERT INTO group_calculations (
          profile_id,
          group_id,
          top_events_90_days
        )
        SELECT
          ?,
          groups.id AS group_id,
          top_events_90_days
        FROM `groups`
          LEFT JOIN (#{top_events(score.id, args)}) events ON events.group_id = groups.id
        ON DUPLICATE KEY UPDATE
          top_events_90_days = VALUES(top_events_90_days)
      ], *args)
      end

      def top_events(profile_id, args)
        query = Query::TopEventsNinetyDays.new(profile_id: profile_id)
        args.concat(query.args)
        query.sql
      end
  end
end
