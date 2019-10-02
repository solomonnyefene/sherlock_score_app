module App
  class SegmentationsController < KmAuthenticatedController
    load_resource :score, parent: true

    def show
      authorize! :read, @score
      @score.product.query do |query|
        segment = nil
        if params[:segment_id] != "-1" && params[:segment_id] != "0"
          segment = params[:segment_id]
        end

        segmentation_params = {
          scope: params[:scope],
          trait_id: params[:trait_id],
          active: (params[:active] == 'true' || params[:segment_id] == '-1'),
          profile_id: @score.id,
          segment_id: segment,
          limit: params[:limit],
        }
        @values = query.segmentation(**segmentation_params).all.map do |curr_segment|
          curr_segment["others"] = curr_segment["others"] == 1

          curr_segment
        end
        @total = query.segmentation_total(**segmentation_params).first.values.first
      end
    end
  end
end
