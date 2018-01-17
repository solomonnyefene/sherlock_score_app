module Queries
  class TopUsersController < Queries::QueryController
    def run
      sql = "
      SELECT
        utrv.last_value as email,
        scores.score
      FROM (
        SELECT
          s.user_id,
          LEAST(SUM(score) / #{ quantile_score }, 1.0) AS score
        FROM user_event_scores s
        WHERE days_ago < #{ days_ago || 14 }
        GROUP BY s.user_id
      ) AS scores
      JOIN user_traits_resolved_values utrv
        ON utrv.user_id = scores.user_id
          AND utrv.trait_name = 'email'
        ORDER BY score DESC
        LIMIT #{params[:limit] || 50} OFFSET #{params[:offset] || 0}
      "

      users = $reporting_db.query(sql, as: :array)

      # TODO: Normalize query responses using JB.
      render json: {
        success: true,
        offset: params[:offset] || 0,
        data: users
      }
    end
  end
end
