require_relative 'redis'
require 'flipper/adapters/redis'

redis = Redis::Namespace.new(:flipper, redis: REDIS)
FLIPPER = Flipper.new(Flipper::Adapters::Redis.new(redis))

Flipper.register :staff do |actor|
  actor.email.match(/.*@sherlockscore.com\Z/)
end
