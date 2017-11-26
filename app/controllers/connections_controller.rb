class ConnectionsController < AuthenticatedController
  def index
    @connections = Connection.where(product_params)
  end

  private

  def product_params
    params.permit(:product_id)
  end
end
