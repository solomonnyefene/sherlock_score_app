class ConnectionsController < AuthenticatedController
  def index
    @connections = Connection.where(product_id: product.id)
    puts @connections
  end

  private

  def product
    @product ||= current_user.products.first
  end
end
