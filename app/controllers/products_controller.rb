class ProductsController < KmAuthenticatedController
  load_and_authorize_resource

  before_action :update_km, only: :update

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
    params.permit(:name, :account_id_mapping, :account_display_name_mapping)
  end

  def update_km
    return unless params.has_key?(:account_id_mapping)

    response = Kissmetrics::CAR::ScoreProducts.update!(
      km_product_id: @product.km_product_id,
      group_prop_name: update_params[:account_id_mapping]
    ).payload

    unable_to_register unless response.successful?
  end

  def unable_to_update
    render status: 500, json: { success: false, message: 'We were unable to save your account mapping.' }
  end
end
