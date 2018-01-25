module ReportingDB
  class Activity < ReportingDB::Base
    def self.scored_events(lookback: 7, product:)
      db = database_for(product)

      query(%[
        SELECT event_id as id, name,
          COUNT(DISTINCT user_id) AS active_users,
          CAST(SUM(count) as UNSIGNED) AS total_events,
          AVG(score) as avg_score
        FROM #{db}.user_event_counts
          JOIN #{db}.events ON id = event_id
          LEFT JOIN #{db}.current_user_scores_#{lookback}d USING (user_id)
        WHERE days_ago < ? AND event_id IN (SELECT event_id FROM #{db}.event_weights)
        GROUP BY event_id
        ORDER BY total_events DESC;
      ].squish, lookback)
    end

    # TODO: Condense these two queries by conditionally adding missing WHERE
    def self.all_events(lookback: 7, product:)
      db = database_for(product)

      query(%[
        SELECT event_id as id, name,
          COUNT(DISTINCT user_id) AS active_users,
          CAST(SUM(count) as UNSIGNED) AS total_events,
          AVG(score) as avg_score
        FROM #{db}.user_event_counts
          JOIN #{db}.events ON id = event_id
          LEFT JOIN #{db}.current_user_scores_#{lookback}d USING (user_id)
        WHERE days_ago < ?
        GROUP BY event_id
        ORDER BY total_events DESC;
      ].squish, lookback)
    end

    def self.event(id, lookback: 7, product:)
      db = database_for(product)
      score_table = CURRENT_USER_SCORE_TABLES.fetch(lookback)

      query(%(
        SELECT event_id as id, name,
          COUNT(DISTINCT user_id) AS active_users,
          CAST(SUM(count) as UNSIGNED) AS total_events,
          AVG(score) as avg_score
        FROM #{db}.user_event_counts
          JOIN #{db}.events ON id = event_id
          LEFT JOIN #{db}.#{score_table} USING (user_id)
        WHERE days_ago < ? AND id = ?
        GROUP BY event_id
        ORDER BY total_events DESC;
      ).squish, lookback, id)
    end
  end
end
