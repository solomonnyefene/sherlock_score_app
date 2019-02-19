class TraitsController < KmAuthenticatedController
  load_and_authorize_resource :product
  respond_to :json

  def index
    ReportingDB::Connection.for_product(@product) do |db|
      @traits = db.traits
    end
  end
end
