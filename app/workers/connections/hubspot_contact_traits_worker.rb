require "email_regex"

module Connections
  # Public: A worker to handle fetching values from the Hubspot
  #         contact record and then passing them as traits on the
  #         user back into the reporting DB.
  class HubspotContactTraitsWorker
    include Sidekiq::Worker
    include Sidekiq::Throttled::Worker

    sidekiq_options queue: :background

    sidekiq_throttle({
      threshold: {
        limit: ->(params) do
          Providers::Hubspot::JobThreshold.new(params["product_id"]).current_limit
        end,
        period: 10.seconds,
        key_suffix: ->(params) { params["product_id"] },
      },
    })

    # Public: Fetch the user from Hubspot by their email address
    #         and send relevant traits to our tracking API.
    #
    # params - The Hash options that define the target of this worker:
    #          :api_key     - The String API key for the `Product` connected
    #                         to Hubspot.
    #          :credentials - The Hash containing the access and refresh token
    #                         strings for connecting to the Hubspot API.
    #          :email       - The String email address of the user that
    #                         we want to fetch from Hubspot.
    #          :tracking_id - The String identifier that is used to associate
    #                         traits with a user in the reporting DB.
    #
    # Returns nil
    def perform(params)
      params = params.with_indifferent_access
      self.params = params
      self.users = params[:users]
      self.tracker = Providers::Sherlock.new(params[:api_key])
      self.api =
        Providers::Hubspot::Connection.new(
          **params[:credentials].symbolize_keys
        )

      return if users.blank?

      users.each_slice(100) do |users|
        emails = []
        users.each do |user|
          next unless valid_email(user[:email])
          emails.push(user[:email])
        end

        contacts = contacts_by_email(emails)
        users.each do |user|

          contact = contacts[user[:email]&.downcase]
          traits = if !valid_email(user[:email])
            { hubspot_match_message: "missing or invalid email" }
          elsif contact.blank?
            { hubspot_match_message: "contact not matched by email" }
          else
            contact_traits(contact)
          end

          traits[:hubspot_match_timestamp] = Time.now.to_i

          tracker.update_user(user[:tracking_id], traits)
        end
      end
    end
    attr_accessor :account, :api, :owners, :params, :users, :tracker
    private

      def valid_email(email)
        email.present? && email =~ EmailRegex::EMAIL_ADDRESS_REGEX
      end

      def account
        @account ||= api.account
        increase_throttle_limit
        return @account
      rescue ::Faraday::ClientError
        decrease_throttle_limit
      end

      def contacts_by_email(emails)
        res = api.find_contacts_by_email_v3(emails)
        @contacts = res.each_with_object({}) do |contact, hash|
          # NOTE Since a v3 method is used to fetch contacts, properties aren't
          # nested under a 'value' property.
          email = contact.dig("properties", "email")
          next unless email.present?

          hash[email.downcase] = contact
        end
        increase_throttle_limit
        @contacts
      rescue ::Faraday::ClientError
        decrease_throttle_limit
      end

      def contact_traits(contact)
        {
          hubspot_id: contact["id"],
          hubspot_portal_id: account["portalId"],
          hubspot_lifecycle_stage: contact.dig("properties", "lifecyclestage"),
          hubspot_match_message: "Match Found"
        }
        .merge(owner_traits(contact))
        .merge(profile_url(contact))
        .compact
      end

      def profile_url(contact)
        return {} unless contact.key?("id") && account.key?("portalId")
        {
          hubspot_profile_url: "https://app.hubspot.com/contacts/#{account["portalId"]}/contact/#{contact["id"]}",
        }
      end

      def owner_traits(contact)
        id = contact.dig("properties", "hubspot_owner_id")
        owner = owners_by_id[id]
        return {} if owner.blank?

        {
          hubspot_owner_email: owner["email"],
          hubspot_owner_name: [owner["firstName"], owner["lastName"]].join(" ")
        }
      end

      def owners
        @owners ||= api.find_all_owners
        increase_throttle_limit
      rescue ::Faraday::ClientError
        decrease_throttle_limit
      end

      def owners_by_id
        @owners_by_id ||=
          owners.each_with_object({}) do |owner, hash|
            hash[owner["ownerId"]] = owner
          end
      end

      def decrease_throttle_limit
        Providers::Hubspot::JobThreshold.new(params[:product_id]).decrease_limit
      end

      def increase_throttle_limit
        Providers::Hubspot::JobThreshold.new(params[:product_id]).increase_limit
      end
  end
end
