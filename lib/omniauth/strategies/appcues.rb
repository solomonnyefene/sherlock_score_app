require "omniauth"
# An OmniAuth strategy build for AppCues.
# AppCues doesn't use OAuth but we can still mimick
# the general flow of request -> callback.

module OmniAuth
  module Strategies
    class Appcues
      include OmniAuth::Strategy

      option :name, "appcues"

      attr_accessor :account_id

      def request_phase
        # Just redirect to the specific route
        # we built for sherlock. If we publish this
        # as a gem this should be passed in as a param.
        score_id =
          session["omniauth.origin"].match(/scores\/\d+/).to_s.split("/").last
        redirect "/scores/#{score_id}/destinations/appcues/connect"
      end

      def callback_phase
        account_id = request.params["account_id"]

        # Can't really do any sanity checks here besides
        # making sure the account_id isn't empty.
        if !account_id || account_id.blank?
          fail!(:invalid_credentials)
        else
          self.account_id = account_id
          super
        end
      end

      def credentials
        {
          "access_token" => account_id
        }
      end
    end
  end
end
