
require "faraday/logging/formatter"

module Providers
  module Copper
    class Client
      private

        attr_accessor :api_token, :email, :entries

      public

      attr_reader :entries

      def initialize(api_token: nil, email: nil)
        self.api_token = api_token
        self.email = email

        # Holds HTTP recordings that can be saved for visibility.
        self.entries = []
      end

      def fetch_person_by_email(email)
        client.post("/developer_api/v1/people/fetch_by_email", {
          email: email
        }).body
      rescue Faraday::ResourceNotFound => e
        return nil
      end

      def update_person(id, updates)
        client.put("/developer_api/v1/people/#{id}", updates).body
      rescue ::Faraday::ServerError
        Rails.logger.info("#{self.class}: Faraday::ServerError #update_person person_id=#{id}")
      end

      def update_persons(updates)
        client.post("/developer_api/v1/people/bulk_update", updates).body
      rescue ::Faraday::ServerError
        Rails.logger.info("#{self.class}: Faraday::ServerError #update_persons updates=#{updates.to_json}")
      end

      def create_person(fields)
        client.post("/developer_api/v1/people", fields).body
      rescue ::Faraday::ServerError
        Rails.logger.info("#{self.class}: Faraday::ServerError #create_person fields=#{fields.join(',')}")
      end

      def create_persons(persons)
        client.post("/developer_api/v1/people/bulk_create", persons).body
      rescue ::Faraday::ServerError
        Rails.logger.info("#{self.class}: Faraday::ServerError #create_persons persons=#{persons.join(',')}")
      end

      def fetch_lead_by_email(email)
        leads = client.post("/developer_api/v1/leads/search", {
          emails: email
        }).body

        return if leads.blank?

        # TODO:
        # Leads in Copper do not have a unique constraint on email.
        #
        leads.first
      rescue Faraday::ResourceNotFound => e
        return nil
      end

      def update_lead(id, updates)
        client.put("/developer_api/v1/leads/#{id}", updates).body
      rescue ::Faraday::ServerError
        Rails.logger.info("#{self.class}: Faraday::ServerError #update_lead lead_id=#{id}")
      end

      def update_leads(updates)
        client.post("/developer_api/v1/leads/bulk_update", updates).body
      rescue ::Faraday::ServerError
        Rails.logger.info("#{self.class}: Faraday::ServerError #update_leads updates=#{updates.to_json}")
      end

      def create_lead(id, fields)
        client.post("/developer_api/v1/leads", fields).body
      rescue ::Faraday::ServerError
        Rails.logger.info("#{self.class}: Faraday::ServerError #create_lead lead_id=#{id}")
      end

      def create_leads(leads)
        client.post("/developer_api/v1/leads/bulk_create", leads).body
      rescue ::Faraday::ServerError
        Rails.logger.info("#{self.class}: Faraday::ServerError #create_leads leads=#{leads.join(',')}")
      end

      # This method is used to locate the "Copper ID" custom field
      # that is configured in Copper's internal 2928 instance.
      #
      def fetch_company_by_id(id)
        #
        # This value is stored in Copper as a float. For this endpoint,
        # Copper's Developer API will only accept min/max keys for
        # floating point values.
        #
        companies = client.post("/developer_api/v1/companies/search", {
          custom_fields: [
            {
              custom_field_definition_id: 416619, # hard-coded for 2928
              minimum_value: id,
              maximum_value: id,
            }
          ]
        }.compact).body
        return if companies.blank?

        # This should match only 1 company in Copper.
        companies.first
      end

      def fetch_company_by_name(name)
        companies = search_companies(name: name)
        puts "company info >>> #{companies.inspect}"
        return if companies.blank?

        # todo: companies are not uniquely named in Copper
        companies.first
      end

      def update_company(id, updates)
        client.put("/developer_api/v1/companies/#{id}", updates).body
      rescue ::Faraday::ServerError
        Rails.logger.info("#{self.class}: Faraday::ServerError #update_company company_id=#{id}")
      end

      def update_companies(updates)
        client.post("/developer_api/v1/companies/bulk_update", updates).body
      rescue ::Faraday::ServerError
        Rails.logger.info("#{self.class}: Faraday::ServerError #update_companies updates=#{updates.to_json}")
      end

      def create_company(fields)
        client.post("/developer_api/v1/companies", fields).body
      rescue ::Faraday::ServerError
        Rails.logger.info("#{self.class}: Faraday::ServerError #create_company fields=#{fields.join(',')}")
      end

      def create_companies(companies)
        client.post("/developer_api/v1/companies/bulk_create", companies).body
      rescue ::Faraday::ServerError
        Rails.logger.info("#{self.class}: Faraday::ServerError #create_companies companies=#{companies.join(',')}")
      end

      # Search all companies.
      # https://developer.copper.com/companies/list-companies-search.html
      #
      # NOTE pagination is not supported as all of Sherlock's cases expect fairly small
      # result sets (< 3)
      def search_companies(page_size: 25, sort_by: "name", **fields)
        client.post("/developer_api/v1/companies/search", {
          page_size: page_size,
          sort_by: sort_by
        }.merge(**fields)).body
      end

      def fetch_all_custom_fields
        @custom_fields ||=
          client.get("/developer_api/v1/custom_field_definitions").body
      end

      def fetch_all_person_fields
        fields = fetch_all_custom_fields
        return []
        fields.filter { |f| f["available_on"].include? "person" }
      end

      def fetch_all_lead_fields
        fields = fetch_all_custom_fields
        return []
        fields.filter { |f| f["available_on"].include? "lead" }
      end

      def fetch_all_company_fields
        fields = fetch_all_custom_fields
        return []
        fields.filter { |f| f["available_on"].include? "company" }
      end

      def create_custom_field(name:, data_type:, available_on:, options: nil, currency: nil)
        client.post("/developer_api/v1/custom_field_definitions", {
          name: name,
          data_type: data_type,
          available_on: available_on,
          options: options,
          currency: currency,
        }.compact).body
      rescue ::Faraday::ServerError
        Rails.logger.info("#{self.class}: Faraday::ServerError #create_custom_field name=#{name}")
      end

      def fetch_account
        client.get("https://api.prosperworks.com/developer_api/v1/account").body
      end

      private

        def client
          @client ||= begin
                        Faraday.new(url: "https://api.prosperworks.com") do |connection|
                          connection.headers["X-PW-AccessToken"] = api_token
                          connection.headers["X-PW-Application"] = "developer_api"
                          connection.headers["X-PW-UserEmail"] = email
                          connection.request :json
                          connection.request :retry, {
                            retry_statuses: [429],
                            max: 10,
                            interval: 10,
                            interval_randomness: 0.5,
                            backoff_factor: 2
                          }
                          connection.options.params_encoder = Faraday::FlatParamsEncoder
                          connection.use :instrumentation
                          connection.use Faraday::Response::ParseJson
                          connection.use Faraday::Response::RaiseError
                          connection.use RecorderMiddleware, entries

                          # Adapter needs to be set after all middleware
                          connection.adapter Faraday.default_adapter
                        end
                      end
        end
    end
  end
end
