class MockFaradayResponse
  attr_reader :body

  def initialize(success, body)
    @success = success
    @body = body
  end

  def success?
    @success
  end
end

module FaradayMacros
  def mock_faraday_response(success, body)
    MockFaradayResponse.new(success, body)
  end
end

RSpec.configure { |config| config.include FaradayMacros }
