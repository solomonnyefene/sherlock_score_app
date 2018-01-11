module Queries
  class ActivityController < Queries::QueryController
    def run
      sql = "
        SELECT event_id,
          COUNT(DISTINCT user_id) AS active_users,
          SUM(count) AS total_events,
          SUM(score) / COUNT(DISTINCT user_id) AS avg_score
        FROM user_event_scores
        WHERE days_ago < #{ days_ago }
        GROUP BY event_id;
      "

      result = SCORE_DB.query(sql, as: :array)

      # TODO: Normalize query responses using JB.
      render json: {
        success: true,
        data: result
      }
    end
  end
end
