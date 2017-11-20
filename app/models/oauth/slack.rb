module Oauth
  class Slack < Oauth::Base
    def request_token; end

    def connection
      @connection ||= slack_connection
    end

    # rubocop:disable Metrics/AbcSize
    def update_connection(_)
      auth = request.env['omniauth.auth']

      connection.update(
        provider: auth['provider'],
        product_id: @product.id,
        user_id: @user.id,
        config: {
          team_url: auth.extra['raw_info.url'],
          team_name: auth.extra['raw_info.team'],
          user_name: auth.extra['raw_info.user'],
          team_id: auth.extra['raw_info.team_id'],
          user_id: auth.extra['raw_info.user_id'],
          bot_user_id: auth.extra['bot_info.bot_user_id']
        },
        # @NOTE These are the bot credentials. We throw the
        # user credentials away.
        credentials: {
          access_token: auth.extra['bot_info.bot_access_token'],
          expires_at: false
        }
      )
    end
    # rubocop:enable Metrics/AbcSize

    private

    # Finds or creates a Connection row for this product.
    def slack_connection
      Connection.find_or_initialize_by(
        product_id: @product.id,
        provider: 'slack',
        user_id: @user.id
      )
    end
  end
end
