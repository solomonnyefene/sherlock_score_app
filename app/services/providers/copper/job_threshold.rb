module Providers
  module Copper
  # Public: Tracks throttle and concurrency limits for Copper related jobs.
    #
    #         The CopperWorker and CopperCompanyAndPeopleTraitsWorker jobs
    #         are often rate limited by Copper's Developer API. The purpose
    #         of this class is to get or set (increase/decrease) a threshold
    #         limit for each job via Sidekiq::Throttled.
    #
    class JobThreshold
      attr_reader :product_id, :cache

      DEFAULT_LIMIT = 150
      MIN_LIMIT = 1

      # @param product_id Threshold limit scoped to a Product ID.
      def initialize(product_id)
        @product_id = product_id
        cache_key   = "CopperJobThreshold:#{product_id}"
        @cache      = Redis::Namespace.new(cache_key, redis: REDIS)
      end

      def current_limit
        (cache.get(:current_limit) || DEFAULT_LIMIT).to_i
      end

      # increase slowly
      def increase_limit
        # Fetch current_limit before `set` is called in the multi block; otherwise,
        # within the multi block, `get` returns Redis::Future instead of the value.
        old_limit = current_limit

        cache.multi do |multi|
          new_limit = [(old_limit + 1), max_limit].min
          multi.set(:current_limit, new_limit)
        end
      end

      # decrease quickly
      def decrease_limit
        # Fetch current_limit before `set` is called in the multi block; otherwise,
        # within the multi block, `get` returns Redis::Future instead of the value.
        old_limit = current_limit

        cache.multi do |multi|
          new_limit = [(old_limit / 2), min_limit].max
          multi.set(:current_limit, new_limit)
        end
      end

      private

      def min_limit
        MIN_LIMIT # if limit falls to 0, jobs will never run
      end

      def max_limit
        case product_id
        when ::Connections::CopperWorker::COPPER_2928_PRODUCT_ID
          350 # 2928 API requests/minute limit is 750 as of 13-APR-2021
        else
          180 # default Dev API reqs/min limit
        end
      end
    end
  end
end