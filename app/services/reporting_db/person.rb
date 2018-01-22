module ReportingDB
  class Person < ReportingDB::Base
    def self.traits(user_id)
      query(%(
        SELECT
          name,
          first_value as firstValue,
          last_value as lastValue
        FROM user_traits_resolved_values
        JOIN traits t ON t.id = trait_id
        WHERE user_id = ?;
      ).squish, user_id)
    end

    def self.event_breakdown(user_id, lookback)
      query(%(
        SELECT event_id as id,
          SUM(count) AS totalCount,
          weight,
          SUM(score) AS totalRawScore
        FROM user_event_scores
        JOIN event_weights using (event_id)
        WHERE days_ago < ?
          AND user_id = ?
        GROUP BY event_id;
      ).squish, lookback, user_id)
    end
  end
end
