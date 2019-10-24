# frozen_string_literal: true

source 'https://rubygems.org'
git_source(:github) { |repo| "https://github.com/#{repo}.git" }

ruby '2.6.5'

gem 'mysql2'
gem 'rails', '~> 6.0'

gem 'administrate'
gem 'anbt-sql-formatter'
gem 'api-ai-ruby'
gem 'bootsnap', require: false
gem 'cancancan'
gem 'colorize'
gem 'danger'
gem 'danger-commit_lint'
gem 'danger-rubocop'
gem 'devise'
gem 'devise-argon2'
gem 'devise-doorkeeper', '~> 1.1.2'
gem 'devise-encryptable'
gem 'devise_invitable'
gem 'doorkeeper', '~> 5.1.0'
gem 'dotenv-rails'
gem 'email_regex', '~> 0.0.1', require: false
gem 'faraday'
gem 'faraday_middleware'
gem 'flipper', '~> 0.16.2'
gem 'flipper-api', '~> 0.16.2'
gem 'flipper-redis', '~> 0.16.2'
gem 'flipper-ui', '~> 0.16.2'
gem 'hashie'
gem 'iso8601'
gem 'jb'
gem 'jquery-rails'
gem 'oauth2'
gem 'oj'
gem 'omniauth'
gem 'omniauth-facebook'
gem 'omniauth-hubspot', github: 'advocately/omniauth-hubspot'
gem 'omniauth-intercom'
gem 'omniauth-salesforce'
gem 'omniauth-slack'
gem 'pretender'
gem 'puma'
gem 'rack-cors', '~> 1.0'
gem 'redis-namespace', '~> 1.6.0'
gem 'sass-rails'
gem 'sentry-raven'
gem 'sidekiq'
gem 'sidekiq-benchmark', '~> 0.6.0'
gem 'sidekiq-throttled', '~> 0.11.0'
gem 'sidekiq-unique-jobs'
gem 'stripe'
gem 'travis', '~> 1.8'
gem 'webpacker', '~> 4.0'
gem 'webpacker-react'

group :development do
  gem 'letter_opener'
  gem 'listen'
  gem 'rubocop', require: false
  gem 'spring'
  gem 'spring-watcher-listen'
end

group :development, :test do
  gem 'factory_bot_rails'
  gem 'pry'
  gem 'rspec-rails'
end

group :test do
  gem 'database_cleaner'
  gem 'shoulda-matchers'
  gem 'timecop'
  gem 'webmock'
end
