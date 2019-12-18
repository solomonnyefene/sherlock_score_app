require 'omniauth'

module OmniAuth
  module Strategies
    class Segment < OmniAuth::Strategies::OAuth2
      option :client_options, {
        auth_scheme: :basic_auth,
        authorize_url: 'https://id.segmentapis.com/oauth2/auth',
        site: 'https://platform.segmentapis.com/',
        token_url: 'https://id.segmentapis.com/oauth2/token'
      }

      option :name, 'segment'

      info do
        {
          app_name: access_token['app_name'],
          install_name: access_token['install_name'],
          source_names: access_token['source_names'],
          workspace_names: access_token['workspace_names']
        }
      end
    end
  end
end
