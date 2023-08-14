module RateLimiter
  # Parent class for implementing job-specific and product-specific AIMD
  # (Additive Increase, Multiplicative Decrease) style rate limiting.
  #
  class Throttler
    attr_reader :cache

    DEFAULT_LIMIT = 180
    MIN_LIMIT = 1

    # @param cache_key String
    def initialize(cache_key)
      @cache = Redis::Namespace.new(cache_key, redis: REDIS)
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

    protected

      def min_limit
        MIN_LIMIT
      end

      def max_limit
        DEFAULT_LIMIT
      end
  end
end
