require 'devise'
require_relative 'request_macros'

RSpec.configure do |config|
  config.include RequestMacros, type: :request
end
