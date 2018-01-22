module ReportingDB
  class ActiveUsers < ReportingDB::Base
    def self.count(lookback = 7)
      query(%[
        SELECT COUNT(user_id)
        FROM current_user_scores_#{lookback}d
      ].squish).first.values.first
    end

    def self.top(limit, lookback: 7)
      where(limit: limit, offset: 0, order: 'DESC', lookback: lookback)
    end

    def self.where(limit: 20, offset: 0, order: 'DESC', lookback: 7)
      query(%[
        SELECT user_traits_resolved_values.last_value, score_table.score
        FROM current_user_scores_#{lookback}d AS score_table
          JOIN user_traits_resolved_values
          ON user_traits_resolved_values.user_id = score_table.user_id
          AND user_traits_resolved_values.trait_id = (
            SELECT id FROM traits WHERE name = 'email'
          )
        ORDER BY score #{order}
        LIMIT ?
        OFFSET ?
      ].squish, limit, offset).to_a
    end
  end
end
