module Queries
  class SegmentsController < Queries::QueryController
    DEFAULT_LIMIT = 50.freeze
    DEFAULT_OFFSET = 0.freeze
    DEFAULT_SORT_BY = 'score'.freeze
    DEFAULT_SORT_DIRECTION = 'DESC'.freeze
    BUCKET_SCORE_RANGES = [
      [0, 24],
      [25, 49],
      [50, 74],
      [75, 100]
    ]

    def run
      sql = "
        SELECT user_id,
          SUM(score) as score
        FROM user_event_scores
        WHERE days_ago < #{ days_ago }
        GROUP BY user_id
        ORDER BY score DESC;
      "
      users = SCORE_DB.query(sql, as: :array)

      top = users.first[1]
      percentiles = [
        top * 0.9 * 0.75,
        top * 0.9 * 0.5,
        top * 0.9 * 0.25,
        0
      ]

      segments = [
        users.select {|user| user[1] >= percentiles[0] },
        users.select {|user| (user[1] < percentiles[0] and user[1] >= percentiles[1]) },
        users.select {|user| (user[1] < percentiles[1] and user[1] >= percentiles[2]) },
        users.select {|user| (user[1] < percentiles[2] and user[1] >= percentiles[3]) }
      ]

      segment_data = []
      segments.each do |segment|
        sum = 0
        segment.each{ |el| sum += el[1] }
        avg = (sum / segment.count) / (top * 0.9) * 100
        if avg > 100
          avg = 100
        end

        segment_data << {
          count: segment.count,
          average: avg.to_i
        }
      end

      # TODO: Normalize query responses using JB.
      render json: {
        success: true,
        data: segment_data
      }
    end

    def run_bucket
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
        WHERE scores.score <= #{ score_max }
          AND scores.score >= #{ score_min }
        ORDER BY `#{ sort_by }` #{ sort_direction }
        LIMIT #{ limit } OFFSET #{ offset };
        SELECT FOUND_ROWS() as total_active_users;
      "

      puts sql

      users = SCORE_DB.query(sql)

      puts users

      SCORE_DB.next_result

      total_active_users = SCORE_DB.store_result.first.as_json['total_active_users']

      puts total_active_users

      # TODO: Normalize query responses using JB.
      render json: {
        success: true,
        data: {
          eventIds: events,
          users: users.as_json,
          count: total_active_users
        }
      }
    end

    private

    def score_min
      score_range[0]
    end

    def score_max
      score_range[1]
    end

    def score_range
      BUCKET_SCORE_RANGES[bucket - 1]
    end

    def bucket
      params[:bucket].to_i
    end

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
