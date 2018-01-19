module ReportingDB
  class ActiveUsers < ReportingDB::Base
    def self.count(lookback: 7)
      score_table = CURRENT_USER_SCORE_TABLES.fetch(lookback)

      query(%(
        SELECT COUNT(user_id)
        FROM #{ score_table }
        WHERE duration = ?
      ).squish, lookback).first.values.first
    end

    def self.top(limit, lookback: 7)
      where(limit: limit, offset: 0, order: 'DESC', lookback: lookback)
    end

    def self.where(limit: 20, offset: 0, order: 'DESC', lookback: 7)
      score_table = CURRENT_USER_SCORE_TABLES.fetch(lookback)

      query(%(
        SELECT user_traits_resolved_values.last_value, #{ score_table }.score
        FROM #{ score_table }
          JOIN user_traits_resolved_values
          ON user_traits_resolved_values.user_id = #{ score_table }.user_id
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
