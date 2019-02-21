class ProductsController < KmAuthenticatedController
  load_and_authorize_resource

  def index
    @products = current_user.products
  end

  def update
    if @product.update(update_params)
      if updated_mapping?
        @product.scores.each(&:enqueue)

        RefreshUserGroupsWorker.perform_async(@product.id, { refresh: true })
      end
    else
      render_error status: 400, messages: @product.errors.full_messages
    end
  end

  private

  def update_params
    @update_params ||= params.permit(
      :name, :account_id_mapping, :account_display_name_mapping
    )
  end

  def updated_mapping?
    update_params.has_key?(:account_id_mapping) ||
      update_params.has_key?(:account_display_name_mapping)
  end
end
