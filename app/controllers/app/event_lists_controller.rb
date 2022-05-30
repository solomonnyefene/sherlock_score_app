module App
  class EventListsController < KmAuthenticatedController
    load_and_authorize_resource :product, parent: true, if: -> { params[:product_id] }
    load_and_authorize_resource :score, parent: true, if: -> { params[:score_id] }

    def show; end

    private

    attr_accessor :product, :score

    def events
      @events ||= cache [product, score, params[:q]] do
        product.query do |query|
          query.events(
            include: {
              count: true,
              id: true,
              name: true,
              weighted: true
            },
            limit: params[:q].present? ?  100 : nil,
            matches: params[:q],
            order_by: 'count',
            desc: true,
            profile_id: score&.id
          ).all
        end
      end
    end
    helper_method :events

    def product
      score&.product || @product || current_product
    end
  end
end
