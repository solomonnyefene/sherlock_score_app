unless ENV['RAILS_ASSETS_PRECOMPILE'] == "true"
require 'redis-namespace'

uri = URI.parse(ENV['REDIS_URL'])
REDIS ||= Redis.new(host: uri.host, port: uri.port, password: uri.password)
end
