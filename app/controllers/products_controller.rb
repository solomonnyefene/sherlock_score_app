class ProductsController < KmAuthenticatedController
  def index
    @products = current_user.products
  end

  def update
    if current_product.update(update_params)
      if updated_mapping?
        current_product.scores.each(&:enqueue)
        RefreshUserGroupsWorker.perform_async(current_product.id, { refresh: true, delete_user_groups: true  })
        current_product.scores.each(&:touch)
      end
    else
      render_error status: 400, messages: current_product.errors.full_messages
    end
  end

  private

    def update_params
      @update_params ||= params.permit(
        :account_display_name_mapping,
        :account_id_mapping,
        :name,
        :owner_email_trait,
        :owner_name_trait,
        :set_owner_manually,
        :apply_account_owner
      )
    end

    def updated_mapping?
      update_params.key?(:account_id_mapping) ||
        update_params.key?(:account_display_name_mapping) ||
        update_params.key?(:owner_email_trait) ||
        update_params.key?(:owner_name_trait)
    end
end
