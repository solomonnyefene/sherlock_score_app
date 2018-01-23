module ReportingDB
  class Activity < ReportingDB::Base
    USER_SCORE_TABLES = {
      1 => 'current_user_scores_1d',
      7 => 'current_user_scores_7d',
      30 => 'current_user_scores_30d'
    }.freeze

    def self.scored_events(lookback: 7)
      score_table = CURRENT_USER_SCORE_TABLES.fetch(lookback)

      query(%(
        SELECT event_id as id, name,
          COUNT(DISTINCT user_id) AS active_users,
          CAST(SUM(count) as UNSIGNED) AS total_events,
          AVG(score) as avg_score
        FROM user_event_counts
          JOIN events ON id = event_id
          LEFT JOIN #{score_table} USING (user_id)
        WHERE days_ago < ? AND event_id IN (SELECT event_id FROM event_weights)
        GROUP BY event_id
        ORDER BY total_events DESC;
      ).squish, lookback)
    end

    def self.all_events(lookback: 7)
      score_table = CURRENT_USER_SCORE_TABLES.fetch(lookback)

      query(%(
        SELECT event_id as id, name,
          COUNT(DISTINCT user_id) AS active_users,
          CAST(SUM(count) as UNSIGNED) AS total_events,
          AVG(score) as avg_score
        FROM user_event_counts
          JOIN events ON id = event_id
          LEFT JOIN #{score_table} USING (user_id)
        WHERE days_ago < ?
        GROUP BY event_id
        ORDER BY total_events DESC;
      ).squish, lookback)
    end
  end
end
