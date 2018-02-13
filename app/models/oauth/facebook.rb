module Oauth
  class Facebook < Oauth::Base
    FACEBOOK_INTEGRATION = 'facebook'.freeze

    def request_token; end

    def connection_authorization
      @connection_authorization ||= facebook_connection_authorization
    end

    def update_connection_authorization(_)
      auth = request.env['omniauth.auth']
      connection_authorization.update(
        integration: FACEBOOK_INTEGRATION,
        product_id: @product.id,
        user_id: @user.id,
        credentials: {
          access_token: auth.credentials['token'],
          # NOTE Tokens don't expire after we upgrade to standard access.
          expires_at: Time.at(auth.credentials['expires_at']).utc
        }
      )
    end

    private

    def facebook_connection_authorization
      ConnectionAuthorization.find_or_initialize_by(
        product_id: @product.id,
        integration: FACEBOOK_INTEGRATION,
        user_id: @user.id
      )
    end
  end
end
