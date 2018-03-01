class ProductsController < KmAuthenticatedController
  load_and_authorize_resource

  def index
    @products = current_user.products
  end

  def update
    unless @product.update(update_params)
      render_error status: 400, messages: @product.errors.full_messages
    end
  end

  private

  def update_params
    params.permit(:name)
  end
end
