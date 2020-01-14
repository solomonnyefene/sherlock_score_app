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
          access_token: auth.credentials['token'],
          expires_at: auth.credentials['expires_at']
        },
        metadata: auth.info
      )
      SegmentDestination.create_or_update(
        api_key: product.api_key,
        install_name: auth.info['install_name'],
        source_names: auth.info['source_names'],
        token: auth.credentials['token']
      )
      @product.account.update(integrated_segment: true)
      track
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

    def track
      InternalSegmentTracker.connected_to_segment(user_emails)
    end

    def user_emails
      @product.account.users.map(&:email)
    end
  end
end
