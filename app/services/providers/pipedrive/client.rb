
require "faraday/logging/formatter"

module Providers
  module Pipedrive
    class Client
      include Errors

      private

        attr_accessor :access_token, :expires_at, :refresh_token, :company_domain, :entries

      public

      attr_reader :entries

      def initialize(access_token: nil, expires_at: nil, refresh_token:, company_domain: nil)
        self.access_token = access_token
        self.expires_at = expires_at
        self.refresh_token = refresh_token
        self.company_domain = company_domain

        # Holds HTTP recordings that can be saved for visibility.
        self.entries = []
      end

      def fetch_person(id)
        res = get("/api/v1/persons/#{id}")
        res["data"]
      end

      def fetch_person_by_email(email)
        res = search_persons(
          term: email,
          fields: ["email"],
          exact: true
        )

        match = res["items"].sort_by! { |i| -i["result_score"] }.first
        if match.present?
          match["item"]
        else
          nil
        end
      end

      def update_person(id, *updates)
        res = put("/api/v1/persons/#{id}", *updates)
        res["data"]
      end

      # Search all persons.
      # https://developers.pipedrive.com/docs/api/v1/#!/Persons/get_persons_search
      #
      # NOTE pagination is not supported as all of Sherlock's cases expect fairly small
      # result sets (< 3)
      def search_persons(term:, fields:, exact: true)
        res = get("/api/v1/persons/search", {
          term: term,
          fields: fields,
          exact: exact
        })

        res["data"]
      end

      def fetch_organization(id)
        res = get("/api/v1/organizations/#{id}")
        res["data"]
      end

      def fetch_organization_by_name(name)
        res = search_organizations(
          term: name,
          fields: ["name"],
          exact: false
        )

        match = res["items"].sort_by! { |i| -i["result_score"] }.first
        if match.present?
          match["item"]
        else
          nil
        end
      end

      def update_organization(id, *updates)
        res = put("/api/v1/organizations/#{id}", *updates)
        res["data"]
      end

      # Search all organizations.
      # https://developers.pipedrive.com/docs/api/v1/#!/Organizations/get_organizations_search
      #
      # NOTE pagination is not supported as all of Sherlock's cases expect fairly small
      # result sets (< 3)
      def search_organizations(term:, fields:, exact: true)
        res = get("/api/v1/organizations/search", {
          term: term,
          fields: fields,
          exact_match: exact
        })

        res["data"]
      end

      def fetch_all_person_fields
        res = get("/api/v1/personFields")
        res["data"]
      end

      def fetch_all_organization_fields
        res = get("/api/v1/organizationFields")
        res["data"]
      end

      def create_person_field(name:, type:, options: nil)
        res = post("/api/v1/personFields", {
          name: name,
          field_type: type,
          options: options,
        }.compact)
        res["data"]
      end

      def create_organization_field(name:, type:, options: nil)
        res = post("/api/v1/organizationFields", {
          name: name,
          field_type: type,
          options: options,
        }.compact)
        res["data"]
      end

      def revoke_token
        refresh_client.post("/oauth/revoke", {
          token: refresh_token
        }).body
      end

      private

        def get(*args)
          parse_request(client.get(*args))
        end

        def post(*args)
          parse_request(client.post(*args))
        end

        def put(*args)
          parse_request(client.put(*args))
        end

        def parse_request(res)
          body = res.body.presence || {}

          klass = error_class_by_status_code(res.status)
          if klass.present? || !body["success"]
            msg = body["error"].presence || "#{res.status} status code returned"
            info = body["error"].presence
            raise klass.new(msg, info)
          end

          body
        end

        def client
          @client ||= begin
                        refresh_access_token!
                        Faraday.new(url: "https://#{company_domain}.pipedrive.com") do |connection|
                          connection.request :authorization , :Bearer, access_token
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
        # Returns a Boolean representing whether the token was changed or not.
        def refresh_access_token!
          return false if Time.zone.at(expires_at) > Time.zone.now
          result = fetch_new_tokens
          self.access_token = result[:access_token]
          self.expires_at = (result[:expires_in] / 3600).hours.from_now
          self.refresh_token = result[:refresh_token]
          true
        end

        def fetch_new_tokens
          refresh_client.post("/oauth/token", {
                                grant_type: :refresh_token,
                                refresh_token: refresh_token
                              }).body.symbolize_keys.tap do |result|
            raise StandardError, result[:message] unless result[:access_token]
          end
        end

        def refresh_client
          @refresh_client ||= Faraday.new(url: "https://oauth.pipedrive.com") do |connection|
            connection.request :url_encoded
            connection.basic_auth(ENV["PIPEDRIVE_CLIENT_ID"], ENV["PIPEDRIVE_CLIENT_SECRET"])
            connection.use Faraday::Response::ParseJson
            connection.adapter Faraday.default_adapter
            connection.use RecorderMiddleware, entries
          end
        end
    end
  end
end
