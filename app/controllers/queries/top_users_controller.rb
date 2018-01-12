module Queries
  class TopUsersController < Queries::QueryController
    def run
      sql = "
        SELECT ltv.value as email,
          LEAST(SUM(score) / #{ quantile_score }, 1.0) AS score
        FROM user_event_scores s
          JOIN user_trait_values utv ON (utv.user_id = s.user_id)
          JOIN traits t ON (t.id = utv.trait_id AND t.name = 'email')
          JOIN trait_values ltv ON (ltv.id = last_value_id)
        WHERE days_ago < #{params[:days_ago] || 14}
        GROUP BY s.user_id
        ORDER BY score DESC
        LIMIT #{params[:limit] || 50} OFFSET #{params[:offset] || 0}
      "

      users = SCORE_DB.query(sql, as: :array)

      # TODO: Normalize query responses using JB.
      render json: {
        success: true,
        offset: params[:offset] || 0,
        data: users
      }
    end
  end
end
