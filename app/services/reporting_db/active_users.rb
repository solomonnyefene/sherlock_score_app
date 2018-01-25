module ReportingDB
  class ActiveUsers < ReportingDB::Base
    def self.all(lookback: 7, by: 'score', order: 'DESC', limit: 50, offset: 0, product:)
      db = database_for(product)
      event_map = event_map_for(product)
      cases = event_map.map do |id, name|
        ", SUM(CASE WHEN ues.event_id = #{id} THEN ues.count ELSE 0 END) AS `#{escape(name)}`"
      end

      query(%[
        SELECT scores.user_id AS id, utrv.last_value AS email, scores.*
        FROM (
          SELECT
            ues.user_id,
            ROUND(LEAST(SUM(ues.score), 1) * 100, 1) AS score
            #{cases.join(' ')}
          FROM #{db}.user_event_scores AS ues
          WHERE ues.days_ago < ?
          GROUP BY ues.user_id
        ) AS scores
        JOIN user_traits_resolved_values utrv
          ON utrv.user_id = scores.user_id
          AND utrv.trait_name = 'email'
        ORDER BY scores.`#{escape(by)}` #{order}
        LIMIT ?
        OFFSET ?
      ].squish, lookback, limit, offset).to_a
    end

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

    #private

    def self.event_map_for(product)
      db = database_for(product)

      execute(%[
        SELECT id, name
        FROM #{db}.events
        WHERE id IN (SELECT event_id FROM #{db}.event_weights)
      ].squish, as: :array).to_h
    end
  end
end
