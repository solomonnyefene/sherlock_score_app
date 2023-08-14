module Providers
  # Public: Provides an interface to our own tracking API
  #
  #         This is a wrapper to make it easy to send data into our
  #         reporting DBs via the public API.
  #
  #         Using this is encouraged because it ensures we dogfood our
  #         own API and we don't accidentally circumvent any of the
  #         processing performed by the consumer when trying to add new
  #         traits.
  class Sherlock
    def initialize(api_key)
      raise ArgumentError, "missing api_key" unless api_key.present?
      self.api_key = api_key
    end

    # Public: Record an event in the Sherlock reporting DB with the supplied
    #         name and user.
    #
    # event_name  - A String of the event name.
    #
    # tracking_id - A String representing the ID of the user who triggered
    #               the event.
    #
    # Returns a Faraday::Response
    def send_event(event_name, tracking_id)
      puts "SENDING EVENT>>>>>>"
      post "/v1/events", {
        api_key: api_key,
        event: event_name,
        timestamp: Time.zone.now.to_datetime.strftime("%Q").to_i,
        user_id: tracking_id
      }
    end

    # Public: Update a group in the Sherlock reporting DB with the provided
    #         traits.
    #
    # tracking_id - An Integer representing the tracking_id of the group we want
    #               to update.
    #
    # traits      - A Hash of the traits we want to track against the group.
    #
    # Returns a Faraday::Response
    def update_group(tracking_id, traits)
      puts "UPDATING GROUP EVENT>>>>>>"
      post "/v1/groups", {
        api_key: api_key,
        group_id: tracking_id,
        timestamp: Time.zone.now.to_datetime.strftime("%Q").to_i,
        traits: traits,
        type: "group"
      }
    end

    # Public: Update a user in the Sherlock reporting DB with the provided
    #         traits.
    #
    # tracking_id - An Integer representing the tracking_id of the user we want
    #               to update.
    #
    # traits      - A Hash of the traits we want to track against the user.
    #
    # Returns a Faraday::Response
    def update_user(tracking_id, traits)
      puts "UPDATING USER EVENT>>>>>>"
      post "/v1/users", {
        api_key: api_key,
        timestamp: Time.zone.now.to_datetime.strftime("%Q").to_i,
        traits: traits,
        user_id: tracking_id
      }
    end

    private

      attr_accessor :api_key

      delegate :post, to: :client

      def client
        @client ||= Faraday.new(url: ENV["SHERLOCK_TRACKER_API_URL"]) do |connection|
          connection.request :json
          connection.use :instrumentation
          connection.use Faraday::Response::ParseJson
          # connection.response :logger, ::Logger.new(STDOUT), bodies: true

          # Adapter needs to be set after all middleware
          connection.adapter Faraday.default_adapter
        end
      end
  end
end
