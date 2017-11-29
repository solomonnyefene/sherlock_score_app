class ConnectionsController < AuthenticatedController
  load_and_authorize_resource :product
  load_and_authorize_resource :connection, :through => :product

  def index
  end
end
