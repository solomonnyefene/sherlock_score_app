require "faraday/logging/formatter"

module Providers
  module Hubspot
    # Public: Provides an interface to the Hubspot API.
    #
    #         This wrapper exists to prevent us coupling our
    #         app code to the specifics of the Hubspot API.
    #
    #         We are using a simple HTTP wrapper to access the API
    #         because we only have a need to access a few endpoints
    #         so a 3rd party library with coverage for the whole
    #         API seems overkill for our purpose.
    class Connection
      # The App ID of the Sherlock integration.
      # https://app.hubspot.com/developer/5915864/application/198375
      APP_ID = "198375".freeze
      DEFAULT_LEVEL = :info
      private

      attr_accessor :access_token, :expires_at, :refresh_token, :entries

      public

      def initialize(access_token:, expires_at: nil, refresh_token:)
        self.access_token = access_token
        self.expires_at = expires_at
        self.refresh_token = refresh_token

        @entries = []
      end

      def get_credential_info
        refresh_access_token!
        res = get("/oauth/v1/access-tokens/" + access_token)
        raise "failed to get credential info: #{res.status}" if res.status != 200
        res.body
      end

      # Public: Create a company property in Hubspot
      #
      #         A property is a field that is associated with a company
      #         in Hubspot. We use them to store metrics associated with
      #         users and accounts.
      #
      #         This method ensures a common set of defaults for all the
      #         properties we add.
      #
      # Returns a Hash of the API response
      def create_company_property(display_name: nil, name:, type: :number)
        post("properties/v1/companies/properties", {
          formField: false,
          fieldType: :number,
          groupName: "sherlock",
          label: display_name || name.titleize,
          name: "sherlock_#{name.downcase}",
          type: type,
        }).body
      end

      # Public: Create a property in Hubspot
      #
      #         A property is a field that is associated with a contact
      #         in Hubspot. We use them to store metrics associated with
      #         users and accounts.
      #
      #         This method ensures a common set of defaults for all the
      #         properties we add.
      #
      # Returns a Hash of the API response
      def create_property(display_name: nil, name:, type: :number)
        post("properties/v1/contacts/properties", {
          formField: false,
          fieldType: :number,
          groupName: "sherlock",
          label: display_name || name.titleize,
          name: "sherlock_#{name.downcase}",
          type: type,
        }).body
      end

      # Public: Create a company property group in Hubspot.
      #
      #         We can group the properties we add to Hubspot in their
      #         UI by associating each property with a property group.
      #
      #         This method provides a way of creating our default
      #         company property group.
      #
      # Returns a Hash of the API response
      def create_company_property_group(name: "sherlock")
        post("properties/v1/companies/groups", {
          displayName: name.titleize,
          name: name,
        }).body
      end

      # Public: Create an engagement object associated to a Contact or
      #         Company in Hubspot.
      #
      #         We are using the engagement API to create a task and
      #         associate it with either a Contact or a Company.
      #
      #         The owner of the task gets assigned to the record owner
      #         by default so we don't need to pass that information.
      #
      # company_id       - An Integer for the ID of the company to associate
      #                    the task with. Optional.
      # contact_id       - An Integer for the ID of the contact to associate
      #                    the task with. Optional.
      # description      - A String used for the body of the task. Optional.
      # due_at           - An Integer for the timestamp in ms for the due
      #                    date of the task. Defaults to 24 hours from task
      #                    creation.
      # hubspot_owner_id - A String of the ID for the record owner.
      # title            - A String for the title of the task
      #
      # Returns a Hash of the API response
      def create_engagement_note(
        company_id: nil,
        contact_id: nil,
        description: nil,
        due_at: (24.hours.from_now.to_i * 1000),
        hubspot_owner_id: nil,
        title:
      )
        post("engagements/v1/engagements", {
          associations: {
            companyIds: [company_id].compact,
            contactIds: [contact_id].compact,
          },
          engagement: {
            ownerId: hubspot_owner_id,
            timestamp: due_at,
            type: "TASK",
          },
          metadata: {
            body: description,
            status: "NOT_STARTED",
            subject: title,
          },
        }).body
      end

      # Public: Create or update a timeline event for an object.
      #
      #         https://legacydocs.hubspot.com/docs/methods/timeline/create-or-update-event
      #
      # Returns a Hash representing the API response
      def create_or_update_timeline_event(event)
        put("integrations/v1/#{APP_ID}/timeline/event", event)
      end

      # Public: Create a property group in Hubspot.
      #
      #         We can group the properties we add to Hubspot in their
      #         UI by associating each property with a property group.
      #
      #         This method provides a way of creating our default
      #         property group.
      #
      # Returns a Hash of the API response
      def create_property_group(name: "sherlock")
        post("properties/v1/contacts/groups", {
          displayName: name.titleize,
          name: name,
        }).body
      end

      # Public: Request all the companies in an account.
      #
      #         The response is paged, so we run the request in a loop
      #         and while it contains a `has-more` property then we
      #         take the `offset` and make the next request.
      #
      #         The results get appended so that we can return all the
      #         companies in a single method.
      #
      # Returns an Array of Hashes representing the Company record
      def find_all_companies
        companies = []
        has_more = true
        offset = nil
        while has_more
          get("/companies/v2/companies/paged?properties=name&properties=rose_rocket_org_id&properties=hubspot_owner_id&offset=#{offset}").body.tap do |response|


          logfmt(
            level: :info,
            method: 'hubspot.find_all_companies',
            response: response

          )
            companies.push(response["companies"])
            offset = response["offset"]
            has_more = response["has-more"]
          end
        end
        logfmt(
            level: :info,
            method: 'hubspot.find_all_companies-final-result',
            response: companies

          )
        companies.flatten
      end

      # Public: Request all the properties associated with Companies.
      #
      #         We want to ensure that a property exists before attempting
      #         to sync data to it. This method requests a list of all the
      #         properties associated with companies that we can use to
      #         determine if we need to create the necessary properties or
      #         not.
      #
      # Returns an Array of Strings representing the property IDs
      def find_all_company_properties
        get("properties/v1/companies/properties").body.map do |record|
          # HubSpot API will return ["status", "error"] if we are rate limited
          record["name"] if record.is_a?(Hash)
        end
      end

      # Public: Request all the property groups associated with a Company.
      #
      #         This method fetches a list of all the property groups
      #         available for use with Hubspot companies so that we can
      #         use it to determine if our default Sherlock group is
      #         present.
      #
      # Returns an Array of Strings representing the property group IDs
      def find_all_company_property_groups
        get("properties/v1/companies/groups").body.map do |record|
          # HubSpot API will return ["status", "error"] if we are rate limited
          record["name"] if record.is_a?(Hash)
        end
      end

      # Public: Request all the property groups associated with a Contact.
      #
      #         This method fetches a list of all the property groups so
      #         that we can use it to determine if our default Sherlock
      #         group is present.
      #
      # Returns an Array of Strings representing the property group IDs
      def find_all_property_groups
        get("properties/v1/contacts/groups").body.map do |record|
          # HubSpot API will return ["status", "error"] if we are rate limited
          record["name"] if record.is_a?(Hash)
        end
      end

      # Public: Request all the properties associated with an account.
      #
      #         We want to ensure that a property exists before attempting
      #         to sync data to it. This method requests a list of all the
      #         properties on an account that we can use to determine if
      #         we need to create the necessary properties or not.
      #
      # Returns an Array of Strings representing the property IDs
      def find_all_properties
        get("properties/v1/contacts/properties").body.map do |record|
          # HubSpot API will return ["status", "error"] if we are rate limited
          record["name"] if record.is_a?(Hash)
        end
      end

      # Public: Makes a request for a Company record.
      #
      # id - The String of the ID of the company.
      #
      # Returns a Hash
      def find_company(id)
        raise ArgumentError, "id is required" unless id.present?
        get("companies/v2/companies/#{id}").body
      end

      # Public: Makes a batch request for Hubspot Contacts for up to
      #         100 email addresses.
      #
      # Returns a Hash
      def find_contacts_by_email(emails)
        get("contacts/v1/contact/emails/batch/") do |request|
          request.params["email"] = emails
        end.body
      end

      # Public: Makes a batch request for Hubspot Contacts for up to
      #         100 email addresses using their API v3.
      #
      # NOTE The endpoint also return a list of errors but most callers
      # are only concerned with the matched contacts returned in the results
      # response property, so we don't return the list of errors or any other
      # response properties.
      #
      # Returns an Array of contact records
      def find_contacts_by_email_v3(emails)
        res = post("crm/v3/objects/contacts/batch/read", {
          idProperty: "email",
          inputs: emails,
          properties: ["email", "hubspot_owner_id", "lifecyclestage"],
        }).body

        res["results"] || []
      end

      # Public: Makes a request for a Hubspot Contact record based on
      #         an email address.
      #
      # Returns a Hash
      def find_by_email(email)
        raise ArgumentError, "email is required" unless email.present?
        get("contacts/v1/contact/email/#{email}/profile").body
      end

      # Public: Fetch an owner record from Hubspot by the provided ID.
      #
      #         The owners endpoint gives us access to a record that is
      #         associated with Contacts or Companies. It can also be
      #         a Contact or Company itself.
      #
      # id - The String identifier of a Hubspot owner record.
      #
      # Returns a Hash with string keys and values representing an owner
      def find_owner_by_id(id)
        raise ArgumentError, "ID is required" unless id.present?
        get("owners/v2/owners/#{id}").body
      end

      # Public: Fetch all owner records in hubspo.
      #
      # Returns an Array of Hashes representing an owner
      def find_all_owners
        get("owners/v2/owners").body
      end

      # Public: Make a request to batch update a collection of Company
      #         records.
      #
      #         We can update multiple Company records in a single request
      #         using the endpoint described in the Hubspot docs,
      #         https://developers.hubspot.com/docs/methods/companies/batch-update-companies
      #
      #         This endpoint has a limit of 100 records that can be
      #         updated per request. There is no limit on the number of
      #         properties per record.
      #
      #         This is a simple method that requires the company records
      #         to already be in the format the API defines. This is handled
      #         by a separate class and is outside the scope of this particular
      #         method.
      #
      # Returns a Hash representing the API response
      def update_companies(companies)
        post("companies/v1/batch-async/update", companies).body
      end

      # Public: Make a request to batch update a collection of Contact
      #         records.
      #
      #         We can update multiple Contact records in a single request
      #         using the endpoint described in the Hubspot docs,
      #         https://developers.hubspot.com/docs/methods/contacts/batch_create_or_update.
      #
      #         The recommendation in the docs for performance reasons is
      #         to limit each batch to 100 contacts. There is a hard limit
      #         of 1000 contacts if we wish to go bigger.
      #
      #         This is a simple method that requires the user records
      #         to already be in the format the API defines. This is handled
      #         by a separate class and is outside the scope of this particular
      #         method.
      #
      # Returns a Hash representing the API response
      def update_contacts(contacts)
        post("contacts/v1/contact/batch", contacts).body
      end

      # Public: Fetches the Hubspot account details.
      #
      # Returns a Hash representing the Account.
      def account
        get("integrations/v1/me").body
      end

      private

      delegate :get, :post, :put, to: :client

      def client
        @client ||= begin
            refresh_access_token!
            Faraday.new(url: "https://api.hubapi.com/") do |connection|
              connection.authorization :Bearer, access_token
              connection.request :json
              connection.options.params_encoder = Faraday::FlatParamsEncoder
              connection.use :instrumentation
              connection.use Faraday::Response::ParseJson
              connection.use RecorderMiddleware, entries

              # Adapter needs to be set after all middleware
              connection.adapter Faraday.default_adapter
            end
          end
      end

      # Private: Check if the access_token has expired, if so fetch a new one.
      #
      #          Hubspot access tokens have a 6 hour expiry. In order to access
      #          the API after the token has expired we need to request a new
      #          one using a refresh_token.
      #
      #          I opted to check the timestamp of the expiry as a guard on this
      #          process rather than the alternative of blindly making a request
      #          and checking if there was an error.
      #
      #          Even though we still need the code that checks the responses for
      #          the expired token error message, performing the timestamp check
      #          upfront should be faster as it doesn't require an extra HTTP
      #          request. I am operating on the assumption that this will be the
      #          common case.
      #
      #          Once we have determined that the access token has expired, we
      #          need to make a request for a new one. See the Hubspot docs for
      #          the specifics (https://developers.hubspot.com/docs/methods/oauth2/refresh-access-token).
      #
      # Returns a Boolean representing whether the token was changed or not.
      def refresh_access_token!
        return false if Time.zone.at(expires_at) > Time.zone.now
        result = fetch_new_tokens
        self.access_token = result[:access_token]
        self.expires_at = (result[:expires_in] / 3600).hours.from_now
        self.refresh_token = result[:refresh_token]
        true
      end

      def refresh_client
        @refresh_client ||= Faraday.new(url: "https://api.hubapi.com") do |connection|
          connection.request :url_encoded
          connection.use Faraday::Response::ParseJson
          connection.adapter Faraday.default_adapter
          connection.use RecorderMiddleware, entries
        end
      end
      def logfmt(level: DEFAULT_LEVEL, **pairs)
        messages =
          default_log_params.merge(pairs).map do |key, value|
            "#{key}=#{value.inspect}"
          end
  
        Rails.logger.send(level, messages.join(' '))
      end
      def default_log_params
        { worker: self.class.name, params: @params.to_json }
      end
      def default_log_params
        { worker: self.class.name, params: @params.to_json }
      end

      def fetch_new_tokens
        refresh_client.post("/oauth/v1/token", {
          client_id: ENV["HUBSPOT_KEY"],
          client_secret: ENV["HUBSPOT_SECRET"],
          grant_type: :refresh_token,
          refresh_token: refresh_token,
        }).body.symbolize_keys.tap do |result|
          raise StandardError, result[:message] unless result[:access_token]
        end
      end
    end
  end
end
