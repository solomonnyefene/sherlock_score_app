source 'https://rubygems.org'

source 'https://tyEmD1vpMz8BhDsqpPG3@gem.fury.io/me' do
  gem 'oauth2', '~> 1.4.1'
end

git_source(:github) do |repo_name|
  repo_name = "#{repo_name}/#{repo_name}" unless repo_name.include?('/')
  "https://github.com/#{repo_name}.git"
end

ruby '2.4.2', patchlevel: '198'

gem 'rails', '~> 5.1.4'
gem 'pg', '~> 0.18'
gem 'mysql2', '~> 0.4.10'

gem 'administrate'
gem 'api-ai-ruby'
gem 'analytics-ruby', require: false
gem 'aws-sdk-s3', '~> 1'
gem 'bootstrap', '~> 4.1.1'
gem 'cancancan', '~> 2.0.0'
gem 'devise', '~> 4.3.0'
gem 'devise-encryptable', '~> 0.2.0'
gem 'devise-argon2', '~> 1.0.2'
gem 'devise_invitable', '~> 1.7.0'
gem 'dotenv-rails', '~> 2.2.1'
gem 'faraday', '~> 0.13.1'
gem 'faraday_middleware', '~> 0.12.2'
gem 'graphql'
gem 'graphql-guard'
gem 'hashie', '~> 3.5.6'
gem 'iso8601', '~> 0.9'
gem 'jb', '~> 0.4.1'
gem 'jquery-rails'
gem 'jwt', '~> 2.1.0'
gem 'oj', '~> 3.3.9'
gem 'omniauth'
gem 'omniauth-facebook'
gem 'omniauth-slack', '~> 2.3.0'
gem 'omniauth-intercom', '~> 0.1.9'
gem 'omniauth-salesforce'
gem 'pretender'
gem 'pry', '~> 0.11.2'
gem 'puma', '~> 3.7'
gem 'sass-rails', '~> 5.0'
gem 'sentry-raven'
gem 'sidekiq'
gem 'sidekiq-throttled'
gem 'stripe'
gem 'timecop'
gem 'webmock', '~> 3.1.0'
gem 'webpacker', '~> 3.0'
gem 'webpacker-react', '~> 0.3.2'

group :development do
  gem 'foreman'
  gem 'listen', '>= 3.0.5', '< 3.2'
  gem 'spring'
  gem 'spring-watcher-listen', '~> 2.0.0'
  gem 'letter_opener'
end

group :development, :test do
  gem 'factory_bot_rails', '~> 4.8.2'
  gem 'rspec-rails', '~> 3.7.1'
end

group :test do
  gem 'capybara', '~> 2.18.0'
  gem 'capybara-selenium'
  gem 'database_cleaner'
  gem 'shoulda-matchers', '~> 3.1.2'
end

gem 'graphiql-rails', group: :development
