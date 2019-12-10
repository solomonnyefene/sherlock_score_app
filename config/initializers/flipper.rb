require_relative 'redis'
require 'flipper/adapters/redis'

redis = Redis::Namespace.new(:flipper, redis: REDIS)
FLIPPER = Flipper.new(Flipper::Adapters::Redis.new(redis))

Flipper.register :staff do |actor|
  klass, id = actor.flipper_id.split(':')
  target = klass.titleize.constantize.find_by_id(id)
  target&.respond_to?(:email) && target.email&.match(/.*@sherlockscore.com\Z/)
end

Flipper.register :active_accounts do |actor|
  klass, id = actor.flipper_id.split(':')
  target = klass.titleize.constantize.find_by_id(id)
  target&.respond_to?(:products) && !target.products.active.count.zero?
end

Flipper.register :large_accounts do |actor|
  id = actor.flipper_id.split(':').last
  %w(127, 471, 517).include?(id)
end
