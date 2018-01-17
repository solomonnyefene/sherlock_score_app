module Queries
  class PeopleController < Queries::QueryController
    DEFAULT_LIMIT = 50.freeze
    DEFAULT_OFFSET = 0.freeze
    DEFAULT_SORT_BY = 'score'.freeze
    DEFAULT_SORT_DIRECTION = 'DESC'.freeze

    def run
      selects = []
      sums = []

      events.each do |event|
        selects << "scores.`#{ event }`"
        sums << "
          SUM(
            CASE
              WHEN ues.event_id = #{ event }
              THEN ues.count
              ELSE 0
            END
          ) AS `#{ event }`
        "
      end

      sql = "
        SELECT
          SQL_CALC_FOUND_ROWS scores.user_id as id,
          utrv.last_value as email,
          scores.score as score,
          #{ selects.join(', ') }
        FROM (
          SELECT
            ues.user_id,
            ROUND(LEAST( SUM(ues.score) / #{ quantile_score }, 1) * 100, 1) AS score,
            #{ sums.join(', ') }
          FROM user_event_scores ues
          WHERE ues.days_ago < #{ days_ago }
          GROUP BY ues.user_id
          ORDER BY `#{ sort_by }` #{ sort_direction }
        ) as scores
        JOIN user_traits_resolved_values utrv
          ON utrv.user_id = scores.user_id
            AND utrv.trait_name = 'email'
        ORDER BY `#{ sort_by }` #{ sort_direction }
        LIMIT #{ limit } OFFSET #{ offset };
        SELECT FOUND_ROWS() as total_active_users;
      "

      result = $reporting_db.query(sql)

      # Toggle through multi results.
      people = result.as_json
      $reporting_db.next_result
      total_active_users = $reporting_db.store_result.first.as_json['total_active_users']

      # TODO: Normalize query responses using JB.
      render json: {
        success: true,
        data: {
          eventIds: events,
          people: people,
          totalActiveUsers: total_active_users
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
