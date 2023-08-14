module Oauth
  class Copper < Oauth::Base
    def request_token; end

    def connection_authorization
      @connection_authorization ||= copper_connection_authorization
    end

    def update_connection_authorization
      auth = request.env["omniauth.auth"]

      connection_authorization.update(
        integration: "copper",
        product_id: @product.id,
        user_id: @user.id,
        credentials: {
          api_token: auth.credentials["api_token"],
          email: auth.credentials["email"],
          expires_at: false
        }
      )
    end

    private

      # Finds or creates a Connection row for this product.
      def copper_connection_authorization
        ConnectionAuthorization.find_or_initialize_by(
          product_id: @product.id,
          integration: "copper"
        )
      end
  end
end
