module Queries
  class SegmentsController < Queries::QueryController
    def index
      @segments = db.segments(lookback: lookback, **all_params)
    end

    def show
      @segment = db.find_segment(segment_id, **all_params)
      @total = db.count_active_users_between(count_params)
    end

    def preview
      # TODO: pass filter expression tree into SQL translator, return results
      characters = %w[sherlock watson lestrade mycroft moriarty].shuffle
      @preview = characters.map.with_index do |name, index|
        { id: index, email: "#{name}@example.com", score: rand }
      end
    end

    private

    def segment_id
      params.require(:id).to_i
    end

    def all_params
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
