require 'omniauth'
# An OmniAuth strategy build for Copper.
# Copper doesn't use OAuth but we can still mimick
# the general flow of request -> callback.

module OmniAuth
  module Strategies
    class Copper
      include OmniAuth::Strategy

      option :name, 'copper'

      attr_accessor :api_token, :email

      def request_phase
        # Just redirect to the specific route
        # we built for sherlock. If we publish this
        # as a gem this should be passed in as a param.
        score_id =
          session['omniauth.origin'].match(/scores\/\d+/).to_s.split("/").last
        redirect "/scores/#{score_id}/destinations/copper/connect"
      end

      def callback_phase
        api_token = request.params['api_token']
        email = request.params['email']

        # Can't really do any sanity checks here besides
        # making sure the account_id isn't empty.
        if !api_token || api_token.blank? || !email || email.blank?
          fail!(:invalid_credentials)
        else
          self.api_token = api_token
          self.email = email
          super
        end
      end

      def credentials
        {
          'api_token' => api_token,
          'email' => email
        }
      end
    end
  end
end
