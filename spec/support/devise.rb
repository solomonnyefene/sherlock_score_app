require 'devise'
require_relative 'request_macros'
require_relative 'feature_macros'

RSpec.configure do |config|
  config.include RequestMacros, type: :request
  config.include FeatureMacros, type: :feature
end
