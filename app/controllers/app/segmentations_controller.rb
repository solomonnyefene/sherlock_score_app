module App
  class SegmentationsController < KmAuthenticatedController
    load_resource :score, parent: true

    def show
      authorize! :read, @score
      @score.product.query do |query|
        @values = query.segmentation(
          scope: params[:scope],
          trait_id: params[:trait_id],
          active: params[:active] == 'true',
          profile_id: @score.id,
        ).all
      end
    end
  end
end
