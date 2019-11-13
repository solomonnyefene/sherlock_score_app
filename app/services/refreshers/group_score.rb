# The user score refresher is responsible for calculating and caching group scores
#
# See score.rb and user_scores.rb for more information.
#
module Refreshers
  class GroupScore < Refreshers::Score
    def refresh
      super
      add_event_usage(:decreased)
      add_event_usage(:increased)
    end

    def scope
      'group'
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
        FROM groups
          LEFT JOIN #{event_usage(direction, args)} ON event_usage_#{direction}.group_id = groups.id
        ON DUPLICATE KEY UPDATE
          event_usage_#{direction} = VALUES(event_usage_#{direction})
      ], *args)
    end

    def event_usage(direction = :decreased, args = [])
      query = ::Query::EventUsage.new(
        direction: direction,
        lookback: score.lookback,
        profile_id: score.id
      )
      sql = query.sql
      args.concat(query.args)
      %[(#{sql}) AS event_usage_#{direction}]
    end
  end
end
