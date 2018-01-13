module Queries
  class PeopleController < Queries::QueryController
    DEFAULT_LIMIT = 50.freeze
    DEFAULT_OFFSET = 0.freeze
    DEFAULT_SORT_BY = 'score'
    DEFAULT_SORT_DIRECTION = 'DESC'

    def run
      selects = []
      sums = []

      events.each do |event|
        selects << "scores.#{ event }_count as `#{ event }`"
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
        SELECT
          SQL_CALC_FOUND_ROWS scores.user_id,
          tv.value as identity,
          scores.score as score,
          #{ selects.join(', ') }
        FROM (
          SELECT
            ues.user_id,
            ROUND(LEAST(SUM(ues.score), #{ quantile_score })/ #{ quantile_score } * 100, 1) AS score,
            #{ sums.join(', ') }
          FROM user_event_scores ues
          WHERE ues.days_ago < #{ days_ago }
          GROUP BY ues.user_id, ues.event_id
        ) as scores
        JOIN traits t
          ON t.name = 'email'
        LEFT JOIN user_trait_values utv
          ON utv.user_id = scores.user_id
          AND utv.trait_id = t.id
        JOIN trait_values tv
          ON tv.id = utv.last_value_id
        ORDER BY `#{ sort_by }` #{ sort_direction }
        LIMIT #{ limit } OFFSET #{ offset };
        SELECT FOUND_ROWS() as total_active_users;
      "

      result = SCORE_DB.query(sql, as: :array)

      # Toggle through multi results.
      people = result.as_json
      SCORE_DB.next_result
      total_active_users = SCORE_DB.store_result.first.as_json

      # TODO: Normalize query responses using JB.
      render json: {
        success: true,
        data: {
          eventIds: events,
          people: people,
          totalActiveUsers: total_active_users[0]
        }
      }
    end

    private

    def events
      score = current_user.products.first.scores.first
      events = score["config"]["event_weights"].map{|e| e["filter"]["event"]}
    end

    def sort_by
      params.permit({
        sort_by: ['score', 'identity', *events]
      })

      params['sort_by'] || DEFAULT_SORT_BY
    end

    def sort_direction
      params.permit({
        sort_direction: ['asc', 'ASC', 'desc', 'DESC']
      })

      params['sort_direction'] || DEFAULT_SORT_DIRECTION
    end

    def limit
      params[:limit] || DEFAULT_LIMIT
    end

    def offset
      params[:offset] || DEFAULT_OFFSET
    end
  end
end
