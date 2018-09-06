require 'omniauth'
# An OmniAuth strategy build for Segment.
# Segment doesn't use OAuth but we can still mimick
# the general flow of request -> callback.

module OmniAuth
  module Strategies
    class Segment
      include OmniAuth::Strategy

      option :name, 'segment'

      attr_accessor :write_key

      def request_phase
        # Just redirect to the specific route
        # we built for sherlock. If we publish this
        # as a gem this should be passed in as a param.
        score_id =
          session['omniauth.origin'].match(/scores\/\d+/).to_s.split("/").last
        redirect "/scores/#{score_id}/destinations/segment/connect"
      end

      def callback_phase
        write_key = request.params['write_key']

        # Can't really do any sanity checks here besides
        # making sure the write_key isn't empty.
        if !write_key || write_key.blank?
          fail!(:invalid_credentials)
        else
          self.write_key = write_key
          super
        end
      end

      def credentials
        {
          'access_token' => write_key
        }
      end
    end
  end
end
