class EventsController < Queries::QueryController
  load_and_authorize_resource :product

  def index
    ReportingDB::Connection.for_product(@product) do |db|
      @events = db.events
    end
  end
end
