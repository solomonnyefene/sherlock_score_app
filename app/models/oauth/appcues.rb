module Oauth
  class Appcues < Oauth::Base
    APPCUES_INTEGRATION = 'appcues'.freeze

    def request_token; end

    def connection_authorization
      @connection_authorization ||= appcues_connection_authorization
    end

    def update_connection_authorization(_)
      auth = request.env['omniauth.auth']

      connection_authorization.update(
        integration: APPCUES_INTEGRATION,
        product_id: @product.id,
        user_id: @user.id,
        credentials: {
          access_token: auth.credentials['access_token'],
          expires_at: false
        }
      )
    end

    private

    # Finds or creates a Connection row for this product.
    def appcues_connection_authorization
      ConnectionAuthorization.find_or_initialize_by(
        product_id: @product.id,
        integration: APPCUES_INTEGRATION,
        user_id: @user.id
      )
    end
  end
end
