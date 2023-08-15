# Load the Rails application.
require_relative 'application'

# Initialize the Rails application.
Rails.application.initialize!
fork { SidekiqLiveness.run! } if ENV["SIDEKIQ_ENDPOINT"] == 'TRUE'