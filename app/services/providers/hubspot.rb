module Providers
  # Public: Provides an interface to the Hubspot API.
  #
  #         This wrapper exists to prevent us coupling our
  #         app code to the specifics of the Hubspot API.
  #
  #         We are using a simple HTTP wrapper to access the API
  #         because we only have a need to access a few endpoints
  #         so a 3rd party library with coverage for the whole
  #         API seems overkill for our purpose.
  class Hubspot
    def initialize(access_token:)
      self.access_token = access_token
    end

    # Public: Makes a request for a Hubspot Contact record based on
    #         an email address.
    #
    # Returns a Hash
    def find_by_email(email)
      get("contacts/v1/contact/email/#{email}/profile").body
    end

    private

    attr_accessor :access_token

    delegate :get, to: :client

    def client
      @client ||= ::Faraday.new(url: 'https://api.hubapi.com/') do |connection|
        connection.authorization :Bearer, access_token
        connection.request :json
        connection.use :instrumentation
        connection.use Faraday::Response::ParseJson

        # Adapter needs to be set after all middleware
        connection.adapter Faraday.default_adapter
      end
    end
  end
end
