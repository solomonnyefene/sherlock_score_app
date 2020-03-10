module Oauth
  # Public: Take a Omniauth response and create the necessary connection
  #         authorization records.
  class Auth0 < Oauth::Base
    def connection_authorization
      @connection_authorization ||= ConnectionAuthorization.find_or_initialize_by(
        integration: :auth0,
        product_id: product.id,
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
      auth0_user['identities'].each do |identity|
        product.connection_authorizations.find_or_create_by(
          integration: identity['provider'],
          product_id: product.id,
          user_id: user.id
        ).update(
          credentials: identity.slice('access_token', 'expires_in', 'expires_at')
        )
      end
    end

    def request_token; end

    private

    def auth
      @auth ||= request.env['omniauth.auth']
    end

    def auth0_user
      @auth0_user ||= client.user(user_id)
    end

    def client
      @client ||= Auth0Client.new(
        client_id: ENV['AUTH0_MANAGEMENT_CLIENT_ID'],
        client_secret: ENV['AUTH0_MANAGEMENT_CLIENT_SECRET'],
        domain: ENV['AUTH0_MANAGEMENT_DOMAIN']
      )
    end

    def user_id
      auth['extra']['raw_info']['sub']
    end
  end
end
