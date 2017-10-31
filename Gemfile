source 'https://rubygems.org'

git_source(:github) do |repo_name|
  repo_name = "#{repo_name}/#{repo_name}" unless repo_name.include?("/")
  "https://github.com/#{repo_name}.git"
end

ruby '2.4.2', patchlevel: '198'

gem 'rails', '~> 5.1.4'
gem 'pg', '~> 0.18'

gem 'devise', '~> 4.3.0'
gem 'devise-encryptable', '~> 0.2.0'
gem 'devise-argon2', '~> 1.0.2'
gem 'faraday', '~> 0.13.1'
gem 'jbuilder', '~> 2.5'
gem 'jwt', '~> 2.1.0'
gem 'oj', '~> 3.3.9'
gem 'pry', '~> 0.11.2'
gem 'puma', '~> 3.7'
gem 'sass-rails', '~> 5.0'
gem 'uglifier', '>= 1.3.0'
gem 'webpacker', '~> 3.0'
gem 'webpacker-react', '~> 0.3.2'

group :development do
  gem 'listen', '>= 3.0.5', '< 3.2'
  gem 'spring'
  gem 'foreman'
  gem 'spring-watcher-listen', '~> 2.0.0'
end

group :development, :test do
  gem 'dotenv-rails', '~> 2.2.1'
  gem 'rspec-rails', '~> 3.7.1'
end

group :test do
  gem 'shoulda-matchers', '~> 3.1.2'
end
