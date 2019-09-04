require_relative 'redis'
require 'flipper/adapters/redis'

redis = Redis::Namespace.new(:flipper, redis: REDIS)
FLIPPER = Flipper.new(Flipper::Adapters::Redis.new(redis))

Flipper.register :staff do |actor|
  klass, id = actor.flipper_id.split(':')
  target = klass.titleize.constantize.find_by_id(id)
  target&.respond_to?(:email) && target.email&.match(/.*@sherlockscore.com\Z/)
end
