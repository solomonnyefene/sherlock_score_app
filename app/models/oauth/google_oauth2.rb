module Oauth
    class GoogleOauth2 < Oauth::Base
      def connection_authorization
        @connection_authorization ||= ConnectionAuthorization.find_or_initialize_by(
          integration: 'google-oauth2',
          product_id: product.id,
          user_id: user.id
        )
      end
  
      def request_token; end
  
      def update_connection_authorization(_)
        metadata = auth['extra']
        # Scopes aren't getting passed to omniauth
        # We only use omniauth google connection for outreach
        # Thus we have the compose scope and email scope
        # Google Oauth from authentication goes through auth0
        metadata['scope'] = [
            'https://www.googleapis.com/auth/gmail.compose',
            'https://www.googleapis.com/auth/userinfo.email'
        ]

        connection_authorization.update(
          credentials: {
            access_token: auth['credentials']['token'],
            expires_at: auth['credentials']['expires_at'],
            refresh_token: auth['credentials']['refresh_token']
          },
          metadata: auth['extra']
        )
      end
  
      private
  
      def auth
        @auth ||= request.env['omniauth.auth']
      end
    end
  end
