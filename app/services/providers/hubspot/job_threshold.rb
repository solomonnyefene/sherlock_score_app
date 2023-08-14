require "./lib/rate_limiter/throttler.rb"

module Providers
  module Hubspot
    # Tracks throttle and concurrency limits for HubSpot related jobs.
    #
    #   The HubspotWorker job is currently seeing rate limits by Hubspot's
    #   Developer API. The purpose of this class is to increase or decrease
    #   a threshold limit for each job via Sidekiq::Throttled.
    #
    class JobThreshold < ::RateLimiter::Throttler
      DAILY_LIMIT_PER_10_SECONDS = 30

      # @param product_id Threshold limit scoped to a Product ID.
      def initialize(product_id)
        cache_key   = "HubspotJobThreshold:#{product_id}"
        super(cache_key)
      end

      protected

        def max_limit
          DAILY_LIMIT_PER_10_SECONDS
        end
    end
  end
end
