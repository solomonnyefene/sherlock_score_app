module ReportingDB
  class Person < ReportingDB::Base
    def self.by_id(id)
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
  end
end
