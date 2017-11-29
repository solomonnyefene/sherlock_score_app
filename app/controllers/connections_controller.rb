class ConnectionsController < AuthenticatedController
  load_and_authorize_resource :product
  load_and_authorize_resource :connection, :through => :product

  def index
    @connections = connections
  end

  private

  def product
    @product
  end

  def connections
    @product.connections
  end
end
