module OmniAuth
  module Strategies
    autoload :Appcues,
             Rails.root.join('lib', 'omniauth', 'strategies', 'appcues')
    autoload :Hubspot,
             Rails.root.join('lib', 'omniauth', 'strategies', 'hubspot')
    autoload :Intercom,
             Rails.root.join('lib', 'omniauth', 'strategies', 'intercom')
    autoload :Pipedrive,
             Rails.root.join('lib', 'omniauth', 'strategies', 'pipedrive')
    autoload :Segment,
             Rails.root.join('lib', 'omniauth', 'strategies', 'segment')
    autoload :Copper,
             Rails.root.join('lib', 'omniauth', 'strategies', 'copper')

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

  on_failure { |env|
  puts "THIS IS ERROR"
  # puts env.inspect
  OauthController.action(:error).call(env) }

  provider OmniAuth::Strategies::Appcues
  provider OmniAuth::Strategies::Copper
  provider :hubspot,
           ENV['HUBSPOT_KEY'],
           ENV['HUBSPOT_SECRET'],
           scope: %w[crm.objects.contacts.read  crm.objects.contacts.write crm.objects.companies.write crm.schemas.contacts.read crm.objects.companies.read crm.objects.deals.read crm.objects.deals.write crm.schemas.companies.read crm.schemas.companies.write crm.schemas.contacts.write crm.schemas.deals.read crm.schemas.deals.write crm.objects.owners.read oauth timeline].join(' ')
      
  provider :intercom, ENV['INTERCOM_KEY'], ENV['INTERCOM_SECRET']
  provider :salesforce, ENV['SALESFORCE_KEY'], ENV['SALESFORCE_SECRET']
  provider :pipedrive,
           ENV['PIPEDRIVE_CLIENT_ID'],
           ENV['PIPEDRIVE_CLIENT_SECRET'], origin_param: false
  provider :segment,
           ENV['SEGMENT_CLIENT_ID'],
           ENV['SEGMENT_CLIENT_SECRET'],
           scope: 'destination/sherlock'
  provider :slack,
           ENV['SLACK_OAUTH_CLIENT_ID'],
           ENV['SLACK_OAUTH_CLIENT_SECRET'],
           scope:
             %w[chat:write channels:read groups:read commands channels:join chat:write.public].join(',')
  provider :auth0,
           ENV['AUTH0_CLIENT_ID'],
           ENV['AUTH0_CLIENT_SECRET'],
           ENV['AUTH0_DOMAIN'],
           authorize_params: { access_type: 'offline' },
           callback_path: '/auth/auth0/callback',
           
           scope: 'openid email profile offline_access'
  provider :google_oauth2,
           ENV['GOOGLE_OAUTH_CLIENT_ID'],
           ENV['GOOGLE_OAUTH_CLIENT_SECRET'],
           skip_jwt: true, # per https://github.com/zquestz/omniauth-google-oauth2/issues/197
           scope: 'userinfo.email, https://www.googleapis.com/auth/gmail.compose',
           upstream_params:{
            prompt:{ value: "select_account" }
          }
end
