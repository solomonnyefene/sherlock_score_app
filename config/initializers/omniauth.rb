module OmniAuth
  module Strategies
    class Slack < OmniAuth::Strategies::OAuth2
      private

      def callback_url
        options[:redirect_uri] || (full_host + script_name + callback_path)
      end
    end
  end
end


Rails.application.config.middleware.use OmniAuth::Builder do
  configure do |config|
    config.path_prefix = '/destinations/auth'
    config.full_host = 'http://localhost:3000'

  end

  on_failure { |env| OauthController.on_failure(:failure).call(env) }

  provider :slack,
           ENV['SLACK_OAUTH_CLIENT_ID'],
           ENV['SLACK_OAUTH_CLIENT_SECRET'],
           scope: [
             'chat:write:bot',
             'channels:read',
             'groups:read'
           ].join('12')
end
