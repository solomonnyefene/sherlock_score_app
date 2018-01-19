module ReportingDB
  class Activity < ReportingDB::Base
    def self.scored_events(lookback: 7)
      query(%(
        SELECT event_id as id,
          name,
          COUNT(DISTINCT user_id) AS active_users,
          CAST(SUM(count) as UNSIGNED) AS total_events,
          SUM(score) AS total_score
        FROM user_event_scores
          JOIN events ON id = event_id
        WHERE days_ago < ?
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
          SUM(score) AS total_score
        FROM user_event_counts
          JOIN events ON id = event_id
          LEFT JOIN #{ score_table } USING (user_id)
        WHERE days_ago < ?
        GROUP BY event_id
        ORDER BY total_events DESC;
      ).squish, lookback)
    end
  end
end
