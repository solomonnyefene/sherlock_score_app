module Oauth
  class Slack < Oauth::Base
    SLACK_INTEGRATION = 'slack'.freeze

    def request_token; end

    def connection_authorization
      @connection_authorization ||= slack_connection_authorization
    end

    def update_connection_authorization
      Rails.logger.info("Oauth::Slack#update_connection_authorization extra=#{auth.extra}")

      connection_authorization.update(
        integration: SLACK_INTEGRATION,
        product_id:   @product.id,
        user_id:      @user.id,
        metadata: {
          team_url:     team_url,
          team_name:    team_name,
          user_name:    user_name,
          team_id:      team_id,
          user_id:      user_id,
          bot_user_id:  bot_user_id
        },
        # @NOTE These are the bot credentials. We throw the
        # user credentials away.
        credentials: {
          access_token: access_token,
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

    def auth
      request.env['omniauth.auth']
    end

    def team_url
      auth.extra.raw_info.dig('url')
    end

    def team_name
      auth.extra.raw_info.dig('team', 'name')
    end

    def team_id
      auth.extra.raw_info&.dig('team_id')
    end

    def user_name
      auth.extra.raw_info.dig('user')
    end

    def user_id
      auth.extra.raw_info&.dig('user_id') || auth.extra.raw_info.dig('authed_user', 'id')
    end

    def bot_user_id
      auth.extra.bot_info&.dig('bot_user_id') ||
        auth.extra.raw_info.dig('bot_user_id')
    end

    def access_token
      auth.extra&.bot_info&.dig('bot_access_token') ||
        auth&.credentials&.token ||
        auth.extra.raw_info.dig('access_token')
    end

  end
end
