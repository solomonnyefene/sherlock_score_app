module Oauth
  class Intercom < Oauth::Base
    INTERCOM_INTEGRATION = 'intercom'.freeze

    def request_token; end

    def connection_authorization
      @connection_authorization ||= intercom_connection_authorization
    end

    def update_connection_authorization(_)
      auth = request.env['omniauth.auth']

      connection_authorization.update(
        integration: INTERCOM_INTEGRATION,
        product_id: @product.id,
        user_id: @user.id,
        metadata: auth['extra'],
        credentials: {
          access_token: auth['credentials']['token'],
          # NOTE Intercom credentials don't expire.
          expires_at: auth['credentials']['expires_at']
        }
      )
    end

    private

    # Finds or creates a Connection row for this product.
    def intercom_connection_authorization
      ConnectionAuthorization.find_or_initialize_by(
        product_id: @product.id,
        integration: INTERCOM_INTEGRATION,
        user_id: @user.id
      )
    end
  end
end
