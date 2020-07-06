require 'redlock'

module Redlock
    class LockManager
        @client = lock_manager = Redlock::Client.new([ ENV['REDIS_URL'] ])

        def self.client
            @client
        end
    end
end
