module Oauth
  class Slack < Oauth::Base
    SLACK_INTEGRATION = 'slack'.freeze

    def request_token; end

    def connection_authorization
      @connection_authorization ||= slack_connection_authorization
    end

    def update_connection_authorization
      Rails.logger.info("Oauth::Slack#update_connection_authorization response=#{raw_info&.response}")
      Rails.logger.info("Oauth::Slack#update_connection_authorization methods=#{raw_info&.response&.methods ? (raw_info.response.methods-Object.methods).join(', ') : raw_info}")

      metadata = (raw_info&.response.present? && raw_info.response.respond_to?(:to_json)) ? raw_info&.response.to_json : raw_info&.response
      # temporarily store the whole payload
      connection_authorization.update(
        integration: SLACK_INTEGRATION,
        product_id:   @product.id,
        user_id:      @user.id,
        metadata:     metadata,
        credentials: {
          access_token: access_token,
          expires_at: false
        }
      )

      # connection_authorization.update(
      #   integration: SLACK_INTEGRATION,
      #   product_id:   @product.id,
      #   user_id:      @user.id,
      #   metadata: {
      #     team_url:     team_url,
      #     team_name:    team_name,
      #     user_name:    user_name,
      #     team_id:      team_id,
      #     user_id:      user_id,
      #     bot_user_id:  bot_user_id
      #   },
      #   # @NOTE These are the bot credentials. We throw the
      #   # user credentials away.
      #   credentials: {
      #     access_token: access_token,
      #     # NOTE Slack bot tokens don't expire
      #     expires_at: false
      #   }
      # )
    rescue
      Rails.logger.info("Oauth::Slack#update_connection_authorization response=#{raw_info&.response}")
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

    def raw_info
      if auth.extra.raw_info.is_a?(Hashie::Array)
        Rails.logger.info("Oauth::Slack#update_connection_authorization raw_info.is_a?(Hashie::Array)")
        auth.extra.raw_info.first
      elsif auth.extra.raw_info.is_a?(OmniAuth::Slack::AuthHash)
        Rails.logger.info("Oauth::Slack#update_connection_authorization raw_info.is_a?(OmniAuth::Slack::AuthHash)")
        auth.extra.raw_info
      end
    end

    def team_url
      raw_info&.dig('url')
    end

    def team_name
      raw_info&.dig('team', 'name')
    end

    def team_id
      raw_info&.dig('team_id') || raw_info&.dig('team', 'id')
    end

    def user_name
      raw_info&.dig('user')
    end

    def user_id
      raw_info&.dig('user_id') || raw_info&.dig('authed_user', 'id')
    end

    def bot_user_id
      auth.extra&.bot_info&.dig('bot_user_id') ||
        raw_info&.dig('bot_user_id')
    end

    def access_token
      auth.extra&.bot_info&.dig('bot_access_token') ||
        auth&.credentials&.token ||
        raw_info&.dig('access_token')
    end
  end
end
