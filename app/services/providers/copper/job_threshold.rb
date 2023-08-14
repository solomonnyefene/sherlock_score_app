require "./lib/rate_limiter/throttler.rb"

module Providers
  module Copper
    # Tracks throttle and concurrency limits for Copper related jobs.
    #
    #   The CopperWorker and CopperCompanyAndPeopleTraitsWorker jobs
    #   are often rate limited by Copper's Developer API. The purpose
    #   of this class is to get or set (increase/decrease) a threshold
    #   limit for each job via Sidekiq::Throttled.
    #
    class JobThreshold < ::RateLimiter::Throttler
      attr_reader :product_id

      DEFAULT_LIMIT = 180

      # @param product_id Threshold limit scoped to a Product ID.
      def initialize(product_id)
        @product_id = product_id
        cache_key   = "CopperJobThreshold:#{product_id}"
        super(cache_key)
      end

      protected

        def max_limit
          case product_id
          when ::Connections::CopperWorker::COPPER_2928_PRODUCT_ID
            500 # 2928 API requests/minute limit is 750 as of 13-APR-2021
          else
            DEFAULT_LIMIT # default Dev API reqs/min limit
          end
        end
    end
  end
end
