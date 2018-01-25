module ReportingDB
  class User < ReportingDB::Base
    def self.traits(user_id, product:)
      db = database_for(product)

      query(%[
        SELECT
          name,
          first_value as firstValue,
          last_value as lastValue
        FROM #{db}.user_traits_resolved_values
        JOIN #{db}.traits t ON t.id = trait_id
        WHERE user_id = ?;
      ].squish, user_id)
    end

    def self.event_breakdown(user_id, lookback, product:)
      db = database_for(product)

      query(%[
        SELECT event_id as id,
          SUM(count) AS totalCount,
          weight,
          SUM(score) AS totalRawScore
        FROM #{db}.user_event_scores
        JOIN #{db}.event_weights using (event_id)
        WHERE days_ago < ?
          AND user_id = ?
        GROUP BY event_id;
      ].squish, lookback, user_id)
    end

    def self.score_over_time(user_id:, lookback: 7, product:)
      db = database_for(product)

      query(%[
        CALL user_scores_over_time(?, ?);
      ].squish, user_id, lookback)
    end
  end
end
