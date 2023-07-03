unless ENV['RAILS_ASSETS_PRECOMPILE'] == "true"
require "sidekiq/throttled"
Sidekiq::Throttled.setup!

Sidekiq.logger.level = Rails.logger.level

Sidekiq.configure_server do |config|
  config.redis = { url: ENV["REDIS_URL"] }
  config.redis = { size: 50 }
  config.client_middleware do |chain|
    chain.add SidekiqUniqueJobs::Middleware::Client
  end

  config.server_middleware do |chain|
    chain.add SidekiqUniqueJobs::Middleware::Server
  end

  SidekiqUniqueJobs::Server.configure(config)
end

Sidekiq.configure_client do |config|
  config.redis = { url: ENV["REDIS_URL"] }
  config.redis = { size: 2 }
  config.client_middleware do |chain|
    chain.add SidekiqUniqueJobs::Middleware::Client
  end
end
end
SidekiqUniqueJobs.config.lock_info = true