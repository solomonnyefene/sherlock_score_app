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
          access_token: auth["credentials"]["token"],
          expires_at: auth["credentials"]["expires_at"],
          refresh_token: auth["credentials"]["refresh_token"]
        },
        metadata: auth["extra"]
      )
      update_identities
    end

    def request_token; end

    private

      def auth
        @auth ||= request.env["omniauth.auth"]
      end

      def update_identities
        UpdateIdentitiesWorker.perform_async(user.id)
      end
  end
end
