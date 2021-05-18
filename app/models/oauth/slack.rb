module Oauth
  class Slack < Oauth::Base
    SLACK_INTEGRATION = 'slack'.freeze

    def request_token; end

    def connection_authorization
      @connection_authorization ||= slack_connection_authorization
    end

    def update_connection_authorization(_)
      Rails.logger.info("Oauth::Slack#update_connection_authorization")
      auth = request.env['omniauth.auth']

      connection_authorization.update(
        integration: SLACK_INTEGRATION,
        product_id: @product.id,
        user_id: @user.id,
        metadata: {
          team_url: auth.extra.raw_info['url'],
          team_name: auth.extra.raw_info['team'],
          user_name: auth.extra.raw_info['user'],
          team_id: auth.extra.raw_info['team_id'],
          user_id: auth.extra.raw_info['user_id'],
          bot_user_id: auth.extra.bot_info['bot_user_id']
        },
        # @NOTE These are the bot credentials. We throw the
        # user credentials away.
        credentials: {
          access_token: auth.extra.bot_info['bot_access_token'],
          # NOTE Slack bot tokens don't expire
          expires_at: false
        }
      )
    end

    private

    # Finds or creates a Connection row for this product.
    def slack_connection_authorization
      ConnectionAuthorization.find_or_initialize_by(
        product_id: @product.id,
        integration: SLACK_INTEGRATION
      )
    end
  end
end
