Sidekiq.logger.level = Rails.env.test? ? Logger::WARN : Logger::DEBUG

Sidekiq.configure_server do |config|
  config.redis = { url: ENV['REDIS_URL'] }
  config.redis = { size: 12 }
end

Sidekiq.configure_client do |config|
  config.redis = { url: ENV['REDIS_URL'] }
  config.redis = { size: 2 }
end
