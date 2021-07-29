require "sidekiq/throttled"
Sidekiq::Throttled.setup!

Sidekiq.logger.level = Logger::INFO

Sidekiq.configure_server do |config|
  config.redis = { url: ENV["REDIS_URL"] }
  config.redis = { size: 12 }
end

Sidekiq.configure_client do |config|
  config.redis = { url: ENV["REDIS_URL"] }
  config.redis = { size: 2 }
end
