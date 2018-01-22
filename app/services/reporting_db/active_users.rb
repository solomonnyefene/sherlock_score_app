module ReportingDB
  class ActiveUsers < ReportingDB::Base
    def self.count(lookback: 7)
      query(%[
        SELECT COUNT(user_id)
        FROM current_user_scores_#{lookback}d
      ].squish).first.values.first
    end

    def self.count_between_score_range(score_min:, score_max:, lookback: 7)
      puts score_min
      puts score_max
      query(%[
        SELECT COUNT(user_id)
        FROM current_user_scores_#{lookback}d
        WHERE score >= ?
        AND score <= ?
      ].squish, score_min, score_max).first.values.first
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

    # TODO: Replace city_trait with signup_trait once that trait becomes available
    def self.tenure(limit: 1000, offset: 0, order: 'DESC', lookback: 7)
      score_table = CURRENT_USER_SCORE_TABLES.fetch(lookback)

      query(%(
        SELECT email_trait.last_value as email, city_trait.last_value as city, #{ score_table }.score
        FROM #{ score_table }
          JOIN user_traits_resolved_values as email_trait
          ON email_trait.user_id = #{ score_table }.user_id
          AND email_trait.trait_id = (
            SELECT id FROM traits WHERE name = 'email'
          )
          JOIN user_traits_resolved_values as city_trait
          ON city_trait.user_id = #{ score_table }.user_id
          AND city_trait.trait_id = (
            SELECT id FROM traits WHERE name = 'city'
          )
        ORDER BY score #{order}
        LIMIT ?
        OFFSET ?
      ).squish, limit, offset).to_a
    end
  end
end
