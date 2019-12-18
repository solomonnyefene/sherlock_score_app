require 'omniauth'

module OmniAuth
  module Strategies
    class Segment < OmniAuth::Strategies::OAuth2

      DEFAULT_SCOPE = 'destination/sherlock-oauth'

      option :client_options, {
        site: 'https://id.segmentapis.com/oauth2',
        authorize_url: '/auth',
        token_url: '/token'
      }

      option :name, 'segment'
    end
  end
end
