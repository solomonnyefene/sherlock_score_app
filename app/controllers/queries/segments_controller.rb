module Queries
  class SegmentsController < Queries::QueryController
    def index
      @segments = db.segments(lookback: lookback)
    end

    def show
      puts find_segment_params
      @segment = db.find_segment(segment_id, find_segment_params)
      @total = db.count_active_users_between(count_params)
    end

    private

    def segment_id
      params.require(:id).to_i
    end

    def find_segment_params
      params.permit(
        :limit,
        :offset,
        :by,
        :order
      ).to_h.symbolize_keys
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
