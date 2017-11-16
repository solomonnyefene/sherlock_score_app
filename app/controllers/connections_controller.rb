class ConnectionsController < AuthenticatedController
  respond_to :json

  def index
    respond_with Connection.find_by(product_id: product.id)
  end

  private

  def product
    @product ||= current_user.products.first
  end
end
