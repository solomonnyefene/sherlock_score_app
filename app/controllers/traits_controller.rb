class TraitsController < Queries::QueryController
  load_and_authorize_resource :product

  def index
    ReportingDB::Connection.for_product(@product) do |db|
      @traits = db.traits
    end
  end
end
