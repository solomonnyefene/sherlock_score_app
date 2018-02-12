module Oauth
  class Intercom < Oauth::Base
    def request_token; end

    def connection
      @connection ||= intercom_connection
    end

    def update_connection(_)
      auth = request.env['omniauth.auth']

      connection.update(
        provider: auth['provider'],
        product_id: @product.id,
        user_id: @user.id,
        config: auth['extra'],
        # @NOTE These are the bot credentials. We throw the
        # user credentials away.
        credentials: {
          access_token: auth['credentials']['token'],
          expires_at: auth['credentials']['expires_at']
        }
      )
    end
    # rubocop:enable Metrics/AbcSize

    private

    # Finds or creates a Connection row for this product.
    def intercom_connection
      Connection.find_or_initialize_by(
        product_id: @product.id,
        provider: 'intercom',
        user_id: @user.id
      )
    end
  end
end
