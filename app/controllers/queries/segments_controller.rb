module Queries
  class SegmentsController < Queries::QueryController
    DEFAULT_LIMIT = 50
    DEFAULT_OFFSET = 0
    DEFAULT_SORT_BY = 'score'.freeze
    DEFAULT_SORT_DIRECTION = 'DESC'.freeze
    BUCKET_NAMES = [
      'Least Engaged',
      'Passive',
      'Engaged',
      'Most Engaged'
    ].freeze
    BUCKET_SCORE_RANGES = [
      [0, 25],
      [24, 50],
      [49, 75],
      [74, 101]
    ].freeze

    def run
      ranges = BUCKET_SCORE_RANGES.each_with_index.map do |r, i|
        [r.first / 100.0, r.last / 100.0, BUCKET_NAMES[i]]
      end

      segments = ReportingDB::Segments.overview(
        ranges: ranges,
        lookback: lookback,
        product: product
      )

      render json: {
        success: true,
        data: segments
      }
    end

    def run_bucket
      users = ReportingDB::Users.between_score_range(
        score_range: [score_min, score_max],
        quantile_score: quantile_score,
        lookback: lookback,
        events: events,
        product: product
      )

      count = ReportingDB::ActiveUsers.count_between_score_range(
        score_min: (score_min / 100.0),
        score_max: (score_max / 100.0),
        lookback: lookback,
        product: product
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
