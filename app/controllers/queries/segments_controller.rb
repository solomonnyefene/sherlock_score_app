module Queries
  class SegmentsController < Queries::QueryController
    def index
      @segments = db.segments(lookback: lookback)
    end

    def show
      @segment = db.find_segment(segment_id, find_segment_params)
      @count = db.count_active_users_between(count_params)
    end

    private

    def segment_id
      params.require(:id).to_i
    end

    def find_segment_params
      params.permit(
        :limit,
        :offset,
        sort_by: ['score', 'identity', *db.weighted_event_map.values],
        sort_direction: %w[asc ASC desc DESC]
      )
    end

    def count_params
      {
        score_min: (segment_id - 1).to_f / 4,
        score_max: segment_id.to_f / 4,
        lookback: lookback
      }
    end
  end
end
