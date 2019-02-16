class EventsController < Queries::QueryController
  load_and_authorize_resource :product

  def index
    @events = @product.query do |query|
      query.events(include: { id: true, name: true }).all
    end
  end
end
