require 'omniauth'

module OmniAuth
  module Strategies
    class Hubspot < OmniAuth::Strategies::OAuth2
      option :name, "hubspot"
      # option :provider_ignores_state, true

      args [:client_id, :client_secret]

      option :client_options, {
        site: 'https://api.hubapi.com',
        authorize_url: 'https://app.hubspot.com/oauth/authorize',
        token_url: 'oauth/v1/token',
        auth_scheme: :request_body
      }

      option :authorize_params, {
        "Content-Type" => "application/x-www-form-urlencoded;charset=utf-8"
      }
      

      # Public: Declares the callback URL that is passed to the OAuth2
      #         provider and also used to verify the response.
      #
      #         The OAuth2 spec says that the query_params should be the
      #         same in the response as in the original request. There
      #         appears to be an issue with this for Hubspot.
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

      def client
        puts "THESE ARE OPTIONS #{options.client_id}"
         
        ::OAuth2::Client.new(options.client_id, options.client_secret, deep_symbolize(options.client_options))
      end
      def callback_url
        full_host + script_name + callback_path
      end
    end
  end
end


OmniAuth.config.add_camelization 'hubspot', 'HubSpot'