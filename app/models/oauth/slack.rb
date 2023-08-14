module Oauth
  class Slack < Oauth::Base
    SLACK_INTEGRATION = "slack".freeze

    def request_token; end

    def connection_authorization
      @connection_authorization ||= slack_connection_authorization
    end

    def update_connection_authorization
      Rails.logger.info("Oauth::Slack#update_connection_authorization auth=#{auth}")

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
        # NOTE These are the bot credentials. We throw the user credentials away.
        credentials: {
          access_token: access_token,
          # NOTE Slack bot tokens don't expire
          expires_at: false
        }
      )
    end
    def callback
      render plain: { access_token: request.env["omniauth.strategy"].access_token.to_hash,
        auth_hash:  request.env["omniauth.auth"]
      }.to_yaml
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
        request.env["omniauth.auth"]
      end

      # On Feb 2021 Slack changed their API for bot scopes. As a result,
      # the response object changed in format and structure. For future
      # reference, here is an example of the response object:
      #
      # https://www.notion.so/sherlockhq/Slack-integration-084e55d3c76b4c3aacb07146e8b3c870
      #
      def response_data
        auth&.extra&.raw_info&.first&.response&.parsed
      end

      # NOTE `url` is no longer returned in the payload. Leaving this here
      # until we verify there are no legacy use cases or code paths that
      # depend on it appearing in ConnectionAuthorization#metadata.
      #
      def team_url
        response_data&.dig("url")
      end

      def team_name
        response_data&.dig("team", "name")
      end

      def team_id
        response_data&.dig("team", "id") ||
          response_data&.dig("team_id") # legacy
      end

      # NOTE `user` is no longer returned in the payload. Leaving this here
      # until we verify there are no legacy use cases or code paths that
      # depend on it appearing in ConnectionAuthorization#metadata.
      #
      def user_name
        response_data&.dig("user")
      end

      def user_id
        response_data&.dig("authed_user", "id") ||
          response_data&.dig("user_id") # legacy
      end

      def bot_user_id
        response_data&.dig("bot_user_id") ||
          auth.extra&.bot_info&.dig("bot_user_id") # legacy
      end

      # `access_token` appears to be returned in the payload
      # in two different places, for unknown reasons.
      #
      def access_token
        response_data&.dig("access_token") ||
          auth&.credentials&.token ||
          auth.extra&.bot_info&.dig("bot_access_token") # legacy
      end
  end
end
