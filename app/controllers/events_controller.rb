class EventsController < KmAuthenticatedController
  load_and_authorize_resource :product
  respond_to :json

  def index
    @events = @product.query do |query|
      query.events(include: { id: true, name: true }).all
    end
  end
end
