module ReportingDB
  class ActiveUsers < ReportingDB::Base
    def self.count(lookback: 7, product:)
      query(%[
        SELECT COUNT(user_id)
        FROM #{database_for(product)}.current_user_scores_#{lookback}d
      ].squish).first.values.first
    end

    def self.count_between_score_range(score_min:, score_max:, lookback: 7, product:)
      query(%[
        SELECT COUNT(user_id)
        FROM #{database_for(product)}.current_user_scores_#{lookback}d
        WHERE score > ? AND score < ?
      ].squish, score_min, score_max).first.values.first
    end

    def self.top(limit, lookback: 7, product:)
      where(limit: limit, offset: 0, order: 'DESC', lookback: lookback, product: product)
    end

    def self.where(limit: 20, offset: 0, order: 'DESC', lookback: 7, product:)
      db = database_for(product)

      query(%[
        SELECT utrvs.last_value, score_table.score
        FROM #{db}.current_user_scores_#{lookback}d AS score_table
          JOIN #{db}.user_traits_resolved_values AS utrvs
          ON utrvs.user_id = score_table.user_id
          AND utrvs.trait_id = (
            SELECT id FROM traits WHERE name = 'email'
          )
        ORDER BY score #{order}
        LIMIT ?
        OFFSET ?
      ].squish, limit, offset).to_a
    end

    # TODO: Replace city_trait with signup_trait once that trait becomes available
    # TODO: Can we condense the two JOINs with an OR?
    def self.tenure(limit: 1000, offset: 0, order: 'DESC', lookback: 7, product:)
      db = database_for(product)

      query(%[
        SELECT email_trait.last_value as email, city_trait.last_value as city, score_table.score
        FROM #{db}.current_user_scores_#{lookback}d AS score_table
          JOIN #{db}.user_traits_resolved_values AS email_trait
          ON email_trait.user_id = score_table.user_id
          AND email_trait.trait_id = (
            SELECT id FROM #{db}.traits WHERE name = 'email'
          )
          JOIN #{db}.user_traits_resolved_values AS city_trait
          ON city_trait.user_id = score_table.user_id
          AND city_trait.trait_id = (
            SELECT id FROM #{db}.traits WHERE name = 'city'
          )
        ORDER BY score #{order}
        LIMIT ?
        OFFSET ?
      ].squish, limit, offset).to_a
    end
  end
end
