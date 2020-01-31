module App
  class EventListsController < KmAuthenticatedController
    load_and_authorize_resource :product, parent: true

    def show; end

    private

    attr_accessor :product
    helper_method :product

    def events
      @events ||= cache [product, params[:q]] do
          product.query do |query|
          query.events(include: { id: true, name: true, count: true }, limit: 200).all
        end
      end
    end
    helper_method :events
  end
end
