module Oauth
  class Segment < Oauth::Base
    SEGMENT_INTEGRATION = 'segment'.freeze

    def request_token; end

    def connection_authorization
      @connection_authorization ||= segment_connection_authorization
    end

    def update_connection_authorization(_)
      auth = request.env['omniauth.auth']

      connection_authorization.update(
        integration: SEGMENT_INTEGRATION,
        product_id: @product.id,
        user_id: @user.id,
        credentials: {
          access_token: auth.credentials['access_token'],
          # NOTE Segment write keys don't expire.
          expires_at: false
        }
      )
    end

    private

    # Finds or creates a Connection row for this product.
    def segment_connection_authorization
      ConnectionAuthorization.find_or_initialize_by(
        product_id: @product.id,
        integration: SEGMENT_INTEGRATION,
        user_id: @user.id
      )
    end
  end
end
