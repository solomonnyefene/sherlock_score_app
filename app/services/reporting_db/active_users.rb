module ReportingDB
  class ActiveUsers < ReportingDB::Base
    def self.count(lookback: 14)
      query(%(
        SELECT COUNT(user_id)
        FROM current_user_scores
        WHERE duration = ?
      ).squish, lookback).first.values.first
    end

    def self.top(limit, lookback: 14)
      where(limit: limit, offset: 0, order: 'DESC', lookback: lookback)
    end

    def self.where(limit: 20, offset: 0, order: 'DESC', lookback: 14)
      query(%(
        SELECT user_traits_resolved_values.last_value, current_user_scores.score
        FROM current_user_scores
          JOIN user_traits_resolved_values
          ON user_traits_resolved_values.user_id = current_user_scores.user_id
          AND user_traits_resolved_values.trait_id = (
            SELECT id FROM traits WHERE name = 'email'
          )
        WHERE duration = ?
        ORDER BY score #{order}
        LIMIT ?
        OFFSET ?
      ).squish, lookback, limit, offset).to_a
    end
  end
end
