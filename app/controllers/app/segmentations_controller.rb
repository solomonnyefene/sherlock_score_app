module App
  class SegmentationsController < KmAuthenticatedController
    load_resource :score, parent: true

    def show
      authorize! :read, @score
      @score.product.query do |query|
        segment = nil
        if (params[:segment_id] != "-1" && params[:segment_id] != "0")
          segment = params[:segment_id]
        end

        @values = query.segmentation(
          scope: params[:scope],
          trait_id: params[:trait_id],
          active: (params[:active] == 'true' || params[:segment_id] == '-1'),
          profile_id: @score.id,
          segment_id: segment,
        ).all
      end
    end
  end
end
