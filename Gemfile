# frozen_string_literal: true

source "https://rubygems.org"
git_source(:github) { |repo| "https://github.com/#{repo}.git" }

ruby "2.7.6"

gem "mysql2"
gem "rails", "~> 6.1"

gem "administrate"
gem "anbt-sql-formatter"
gem "api-ai-ruby"
# gem 'sidekiq_alive', '~> 2.2', '>= 2.2.3'
gem "audited", "~> 5.0"
gem "auth0", "~> 4.11"
gem "bootsnap", require: false
gem "cancancan"
gem "colorize"
gem "dalli", "~> 2.7"
gem "devise"
gem "devise-argon2"
gem "devise-doorkeeper", "~> 1.1.2"
gem "devise-encryptable"
gem "devise_invitable"
gem "doorkeeper", "~> 5.4.0"
gem "dotenv-rails"
gem "draftjs_exporter", "~> 0.0.7"
gem "email_regex", "~> 0.0.1", require: false
gem "faraday", "~> 1.9"
gem "faraday_middleware", "~> 1.0"
gem "flipper", "~> 0.17.2"
gem "flipper-api", "~> 0.17.2"
gem "flipper-redis", "~> 0.17.2"
gem "flipper-ui", "~> 0.17.2"
gem "ginjo-omniauth-slack", require: "omniauth-slack"
gem "google-api-client", "~> 0.39.2"
gem "hashie"
gem "iso8601"
gem "jb"
gem "jquery-rails"
gem "jwt", "~> 2.2"
gem "lograge"
gem "mail", "~> 2.7"
gem "oauth2", "1.4.7"
gem "oj"
gem "omniauth", "~> 1.9"
gem "omniauth-auth0", "2.5.0"
gem "omniauth-google-oauth2"
# gem 'omniauth-intercom'
gem "omniauth-rails_csrf_protection" #, '~> 0.1.2'
gem "omniauth-salesforce"
# gem 'omniauth-hubspot-full', github: 'romanos/omniauth-hubspot'
gem "pretender"
gem "puma"
gem "rack-cors", "~> 1.1"
gem "react-rails", "~> 2.6"
gem "redlock"
gem "redis-namespace", "~> 1.7.0"
gem "repost", "~> 0.3.2"
gem "sass-rails"
gem "sentry-ruby"
gem "sentry-rails"
gem "sentry-sidekiq"
gem "sidekiq", "~> 6.5.6"
gem "sidekiq-throttled", "~> 0.18.0"
gem "sidekiq-unique-jobs", ">= 7.0.0"
gem "slim", "~> 4.1"
gem "stripe"
gem "webpacker", "~> 5.4"
gem "webpacker-react"
gem "sidekiq-failures"

group :development do
  gem "letter_opener"
  gem "listen"
  gem "rubocop-rails", require: false
  gem "rubocop-performance"
  gem "rubocop-rspec"
  gem "rubocop", require: false
  gem "spring"
  gem "spring-watcher-listen"
end

group :development, :test do
  gem "factory_bot_rails"
  # gem "pry"
  gem "rspec-rails"
  gem 'byebug'
end

group :test do
  gem "simplecov", require: false
  gem "database_cleaner"
  gem "shoulda-matchers"
  gem "timecop"
  gem "webmock"
end
