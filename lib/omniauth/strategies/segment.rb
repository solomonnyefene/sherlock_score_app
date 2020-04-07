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

      # Public: Declares the callback URL that is passed to the OAuth2
      #         provider and also used to verify the response.
      #
      #         The OAuth2 spec says that the query_params should be the
      #         same in the response as in the original request. There
      #         appears to be an issue with this for Segment.
      #
      #         The library we use, omniauth-oauth2, to define the base
      #         strategy made the change to adhere to the spec in 2015.
      #         See https://github.com/omniauth/omniauth-oauth2/issues/81
      #         for more context on that.
      #
      #         As a result, we need to override the callback_url to ignore
      #         the query params.
      #
      # Returns String
      def callback_url
        full_host + script_name + callback_path
      end
    end
  end
end
