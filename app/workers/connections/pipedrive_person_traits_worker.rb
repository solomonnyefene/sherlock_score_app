module Connections
  # Public: A worker responsible for fetching person traits from the
  #         Pipedrive API and then sending them as traits to the user in
  #         our reporting DB.
  #
  #         This worker is throttled to comply with the Pipedrive API rate
  #         limit.
  #
  #         Their minimum rate limit is 80 requests every 2 seconds. We can't guarantee
  #         other Pipedrive workers won't be running in parallel so we must choose a lower
  #         threshold to share throughput. There are higher limits depending on the customer's
  #         Pipedrive plan but there is no mechanism in place to understand what their rate limits
  #         are and what the threshold should be set to.
  class PipedrivePersonTraitsWorker
    include Sidekiq::Worker
    include Sidekiq::Throttled::Worker

    sidekiq_options queue: :background

    sidekiq_throttle({ threshold: { limit: 20, period: 2.seconds } })

    # Public: Fetch person from Pipedrive by first querying the Persons Search endpoint to
    #         retrieve the Pipedrive Person ID, then send the relevant traits
    #         to our API.
    #
    # params - The Hash of options that define the target of this worker:
    #          :api_key           - The String API key for the `Product`
    #                               connected to Pipedrive.
    #          :credentials       - The Hash containing the access and refresh
    #                               token strings for connecting to the Pipedrive
    #                               API.
    #          :email             - The String email of the user we want to fetch from
    #                               Pipedrive.
    #          :tracking_id       - The String tracking ID of the user we want
    #                               to send traits to.
    #
    # Returns nil
    def perform(params)
      return unless params["email"]

      self.metadata = params["metadata"]
      self.client = Providers::Pipedrive::Client.new(
        access_token: params["credentials"]["access_token"],
        expires_at: params["credentials"]["expires_at"],
        refresh_token: params["credentials"]["refresh_token"],
        company_domain: metadata["company_domain"],
      )

      # Fetch person by search
      self.person = client.fetch_person_by_email(params["email"])
      return unless person

      # Fetch person directly, for more granular properties.
      self.person = client.fetch_person(person_id)
      return unless person

      tracker = Providers::Sherlock.new(params["api_key"])
      tracker.update_user(params["tracking_id"], traits)

    rescue ::Providers::Pipedrive::Errors::PipedriveError => e
      # dont requeue if the account is not open
      if e.message == "Company account is not open (possible reason: trial expired, payment details not entered)"
        log("Pipedrive account is closed params=#{params}")
        return
      end

      raise e
    end

    private

      attr_accessor :client, :metadata, :person

      def person_id
        person.dig("id")
      end

      def owner_traits
        return {} if person.dig("owner_id").empty?
        {
          pipedrive_owner_email: person.dig("owner_id", "email"),
          pipedrive_owner_name: person.dig("owner_id", "name"),
        }
      end

      def profile_url
        return {} if person_id.nil?
        {
          pipedrive_profile_url: "https://#{metadata['company_domain']}.pipedrive.com/person/#{person_id}"
        }
      end

      def traits
        { pipedrive_id: person_id }.merge(
          owner_traits
        ).merge(profile_url)
      end

      def log(message)
        logger.info("#{self.class}: #{message}")
      end
  end
end
