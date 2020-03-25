module OmniAuth
  module Strategies
    # tell OmniAuth to load our Segment and AppCues strategies.
    autoload :Segment, Rails.root.join('lib', 'omniauth', 'strategies', 'segment')
    autoload :Appcues, Rails.root.join('lib', 'omniauth', 'strategies', 'appcues')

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
    config.path_prefix = '/destinations/auth' # No need for an ENV var.
    config.full_host = ENV['APP_ROOT']
  end

  on_failure { |env| OauthController.action(:error).call(env) }

  provider OmniAuth::Strategies::Appcues
  provider :facebook, ENV['FACEBOOK_APP_ID'], ENV['FACEBOOK_APP_SECRET']
  provider :hubspot, ENV['HUBSPOT_KEY'], ENV['HUBSPOT_SECRET'], scope: %w[contacts oauth].join(' ')
  provider :intercom, ENV['INTERCOM_KEY'], ENV['INTERCOM_SECRET']
  provider :salesforce, ENV['SALESFORCE_KEY'], ENV['SALESFORCE_SECRET']
  provider :segment, ENV['SEGMENT_CLIENT_ID'], ENV['SEGMENT_CLIENT_SECRET'], scope: 'destination/sherlock'
  provider :slack,
           ENV['SLACK_OAUTH_CLIENT_ID'],
           ENV['SLACK_OAUTH_CLIENT_SECRET'],
           scope: [
             'bot',
             'chat:write:bot',
             'channels:read',
             'groups:read',
             'commands'
           ].join(',')
  provider :auth0, ENV['AUTH0_CLIENT_ID'], ENV['AUTH0_CLIENT_SECRET'], ENV['AUTH0_DOMAIN'],
           authorize_params: {
             access_type: 'offline',
             connection_scope: 'https://www.googleapis.com/auth/gmail.compose',
             scope: 'openid email profile offline_access'
           },
           callback_path: '/auth/auth0/callback'
end
