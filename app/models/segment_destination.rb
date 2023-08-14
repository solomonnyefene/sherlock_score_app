# Public: When adding a Segment connection we can use the provided
#         token to configure the destination via the API.
class SegmentDestination
  API_URL = "https://platform.segmentapis.com/v1beta/".freeze

  def self.create_or_update(api_key:, install_name:, source_names:, token:)
    new(
      api_key: api_key,
      install_name: install_name,
      source_names: source_names,
      token: token
    ).create_or_update
  end

  # Public: Initialize the client to allow us to make API requests
  #         to the beta Segment API.
  #
  # api_key:      A String for the api_key unique to a customer's account.
  # install_name: A String for the ID of the instance of the destination.
  # source_names: An array of Strings representing the path of the source
  #               we have permission to modify on Segment.
  # token:        The String of the install_token returned from the Segment
  #               OAuth flow used to access the API.
  #
  # Return an instance of SegmentDestination
  def initialize(api_key:, install_name:, source_names:, token:)
    self.api_key = api_key
    self.install_name = install_name
    self.source_name = source_names.first
    self.token = token
  end

  # Public: Create a new destination on the customer's Segment workspace.
  #
  #         If a destination doesn't exist, ie. this is the first time they
  #         have connected to Segment, then this will add and configure it.
  #
  #         The token we receive from the initial connection expires after an
  #         hour. The process of fetching a valid token requires another
  #         request to the Segment API. We handle that before attempting to
  #         access the API because it happens so frequently.
  #
  #         In the case of a pre-existing destination, the create response
  #         returns a status code of 409. We use this to instead trigger
  #         an update request.
  #
  # Returns nil
  def create_or_update
    refresh_token!
    create_response = create
    return nil if create_response.status == 200
    update if create_response.status == 409
    nil
  end

  private

    attr_accessor :api_key, :install_name, :source_name, :token

    delegate :patch, :post, to: :client

    def client
      @client ||= Faraday.new(url: API_URL) do |connection|
        connection.request :authorization,  :Bearer, token
        connection.request :json
        connection.options.params_encoder = Faraday::FlatParamsEncoder
        connection.use :instrumentation
        connection.use Faraday::Response::ParseJson

        # Adapter needs to be set after all middleware
        connection.adapter Faraday.default_adapter
      end
    end

    def create
      post(%(#{source_name}/destinations), {
        destination: destination_config.merge({
          name: %(#{source_name}/destinations/sherlock)
        })
      })
    end

    def destination_config
      {
        config: [
          {
            name: %(#{source_name}/destinations/sherlock/config/apiKey),
            value: api_key
          }
        ],
        connection_mode: "CLOUD",
        enabled: true
      }
    end

    def refresh_token!
      token_client = Faraday.new(url: API_URL)
      token_client.basic_auth(ENV["SEGMENT_CLIENT_ID"], ENV["SEGMENT_CLIENT_SECRET"])
      self.token = JSON.parse(token_client.get(%(#{install_name}/token)).body)["access_token"]
    end

    # Private: Make a request to update a destination.
    #
    #          In the docs of the Segment API they specify that we pass a list
    #          of fields to be updated using the `update_mask` attribute.
    #
    #          This is used in conjunction with the PATCH request to only
    #          overwrite selected attributes.
    #
    # Returns Faraday::Response
    def update
      patch(%(#{source_name}/destinations/sherlock), {
        destination: destination_config,
        update_mask: {
          paths: %w[
            destination.config
            destination.enabled
          ]
        }
      })
    end
end
