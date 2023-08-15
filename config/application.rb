require_relative 'boot'

require 'rails/all'

# Require the gems listed in Gemfile, including any gems
# you've limited to :test, :development, or :production.
Bundler.require(*Rails.groups)
Dotenv::Railtie.load

module ScoreAppRails
  class Application < Rails::Application
    log_location = ENV['LOG_PATH'] || config.paths['log'].first
    config.logger = Logger.new(log_location)

    # Initialize configuration defaults for originally generated Rails version.
    config.load_defaults 5.1

    config.autoload_paths << Rails.root.join('app/queries/*')
    config.autoload_paths << Rails.root.join('app/services/*')
    config.autoload_paths << Rails.root.join('app/view_models/*')
    config.autoload_paths << Rails.root.join('lib/**/*')
    config.autoload_paths << Rails.root.join('lib/*')
    config.active_record.use_yaml_unsafe_load = true

    config.active_job.queue_adapter = :sidekiq
    # Settings in config/environments/* take precedence over those specified here.
    # Application configuration should go into files in config/initializers
    # -- all .rb files in that directory are automatically loaded.

    # Don't generate system test files.
    config.generators.system_tests = nil
    config.middleware.insert_before 0, Rack::Cors do
      allow do
        origins '*'
        resource '*', headers: :any, methods: %i[get post options]
      end
    end
  end
end
