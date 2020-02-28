module Oauth
  # Public: Take a Omniauth response and create the necessary connection
  #         authorization records.
  class Auth0 < Oauth::Base
    def connection_authorization
      @connection_authorization ||= ConnectionAuthorization.find_or_initialize_by(
        product_id: product.id,
        integration: provider,
        user_id: user.id
      )
    end

    def update_connection_authorization
      connection_authorization.update(
        credentials: {
          access_token: auth['credentials']['token'],
          expires_at: auth['credentials']['expires_at']
        },
        metadata: auth['extra']
      )
    end

    def request_token; end

    private

    def auth
      @auth ||= request.env['omniauth.auth']
    end

    def provider
      auth['extra']['raw_info']['sub'].split('|').first
    end
  end
end
