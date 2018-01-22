module Queries
  class SegmentsController < Queries::QueryController
    DEFAULT_LIMIT = 50
    DEFAULT_OFFSET = 0
    DEFAULT_SORT_BY = 'score'.freeze
    DEFAULT_SORT_DIRECTION = 'DESC'.freeze
    BUCKET_SCORE_RANGES = [
      [0, 24],
      [25, 49],
      [50, 74],
      [75, 100]
    ].freeze

    def run
      sql = "
        SELECT user_id,
          SUM(score) as score
        FROM user_event_scores
        WHERE days_ago < #{days_ago}
        GROUP BY user_id
        ORDER BY score DESC;
      "
      users = $reporting_db.query(sql, as: :array)

      top = users.first[1]
      percentiles = [
        top * 0.9 * 0.75,
        top * 0.9 * 0.5,
        top * 0.9 * 0.25,
        0
      ]

      segments = [
        users.select { |user| user[1] >= percentiles[0] },
        users.select { |user| (user[1] < percentiles[0] && user[1] >= percentiles[1]) },
        users.select { |user| (user[1] < percentiles[1] && user[1] >= percentiles[2]) },
        users.select { |user| (user[1] < percentiles[2] && user[1] >= percentiles[3]) }
      ]

      segment_data = []
      segments.each do |segment|
        sum = 0
        segment.each { |el| sum += el[1] }
        avg = (sum / segment.count) / (top * 0.9) * 100
        avg = 100 if avg > 100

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
      users = ::ReportingDB::Users.between_score_range(
        quantile_score: quantile_score,
        score_min: score_min,
        score_max: score_max,
        lookback: lookback,
        events: events
      )

      count = ::ReportingDB::ActiveUsers.count_between_score_range(
        score_min: (score_min / 100.0),
        score_max: (score_max / 100.0),
        lookback: lookback
      )

      # TODO: Normalize query responses using JB.
      render json: {
        success: true,
        data: {
          eventIds: events,
          users: users,
          count: count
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


    def sort_by
      params.permit({
        sort_by: ['score', 'identity', *events]
      })

      params['sort_by'] || DEFAULT_SORT_BY
    end

    def sort_direction
      params.permit({
        sort_direction: %w[asc ASC desc DESC]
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
