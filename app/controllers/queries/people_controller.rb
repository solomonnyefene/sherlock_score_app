module Queries
  class PeopleController < Queries::QueryController
    def run
      score = current_user.products.first.scores.first
      events = score["config"]["event_weights"].map{|e| e["filter"]["event"]}

      selects = []
      sums = []

      events.each do |event|
        selects << "scores.#{ event }_count"
        sums << "
          SUM(
            CASE
              WHEN ues.event_id = #{ event }
              THEN ues.count
              ELSE 0
            END
          ) AS #{ event }_count
        "
      end

      sql = "
        SELECT scores.user_id,
          tv.value,
          scores.normalized_score,
          #{ selects.join(', ') }
        FROM (
          SELECT
            ues.user_id,
            ROUND(LEAST(SUM(ues.score), #{ quantile_score })/ #{ quantile_score } * 100, 1)AS normalized_score,
            #{ sums.join(', ') }
          FROM user_event_scores ues
          WHERE ues.days_ago < #{ days_ago }
          GROUP BY ues.user_id, ues.event_id
          ORDER BY normalized_score DESC
        ) as scores
        JOIN traits t
          ON t.name = 'email'
        LEFT JOIN user_trait_values utv
          ON utv.user_id = scores.user_id
          AND utv.trait_id = t.id
        JOIN trait_values tv
          ON tv.id = utv.last_value_id
        ORDER BY scores.normalized_score DESC;
      "

      puts sql

      result = SCORE_DB.query(sql, as: :array)

      # TODO: Normalize query responses using JB.
      render json: {
        success: true,
        data: result
      }
    end
  end
end
