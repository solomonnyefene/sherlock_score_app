module Queries
  class TopUsersController < Queries::QueryController
    def run
      sql = "
        SELECT user_id,
          LEAST(SUM(score) / #{ quantile_score }, 1.0) AS score
        FROM user_event_scores
        WHERE days_ago < #{ days_ago }
        GROUP BY user_id
        ORDER BY score DESC
        LIMIT 20
      "

      users = SCORE_DB.query(sql, as: :array)

      # TODO: Normalize query responses using JB.
      render json: {
        success: true,
        data: users
      }
    end
  end
end
