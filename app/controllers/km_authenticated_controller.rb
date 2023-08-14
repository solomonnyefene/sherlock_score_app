class KmAuthenticatedController < AuthenticatedController
  before_action :register, unless: :registered?

  private

    def register
      product = AccountCreation.new(current_user).call

      if product.valid?
        redirect_to root_path
      else
        render_error(status: 400, messages: product.errors.full_messages)
      end
    end

    def registered?
      current_user.products.any?(&:reporting_database?)
    end
end
