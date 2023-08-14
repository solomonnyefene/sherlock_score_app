require_relative "../../services/providers/hubspot/user_to_contact"

module Connections
  # Public: Sync tracked user details to a matching Hubspot Contact.
  #
  #         We want to keep Sherlock and Hubspot in sync. This worker
  #         is responsible for managing the process of fetching
  #         tracked user data and sending it to Hubspot via their
  #         API.
  class HubspotWorker
    include Sidekiq::Worker
    include Sidekiq::Throttled::Worker

    sidekiq_options queue: :background

    sidekiq_throttle({
      threshold: {
        limit: ->(result) do
          Providers::Hubspot::JobThreshold.new(result["product_id"]).current_limit
        end,
        period: 10.seconds,
        key_suffix: ->(result) { result["product_id"] },
      },
    })

    def perform(result)
      self.result = result
      create_client
      check_hubspot_setup
      update_users
      update_companies
    end

    private

      attr_accessor :client, :result, :connection_history

      def create_client
        self.connection_history = ConnectionHistory.find_by_id(result["connection_history_id"])
        credentials =
          ConnectionAuthorization.find(result["connection_authorization_id"])
            .credentials
        self.client =
          Providers::Hubspot::Connection.new(**credentials.symbolize_keys)
      end

      def check_hubspot_setup
        Providers::Hubspot::CheckSetup.run(
          client: client, score_name: result["score_name"],
        )
      end

      def company_ids_by_email
        @company_ids_by_email ||= begin
            ids = {}
            users_by_group_id.each_slice(100) do |users|
              client.find_contacts_by_email(users.map(&:last)).each do |result|
                properties = result.last["properties"]
                next if properties["associatedcompanyid"].nil?
                ids[properties["email"]["value"]] =
                  properties["associatedcompanyid"]["value"]
              end
            end
            ids
          end
      end

      def existing_emails
        @existing_emails ||= begin
            hubspot_emails = {}
            users.each_slice(100) do |users_slice|
              emails = users_slice.map { |user| user["email"] }
              client.find_contacts_by_email(emails).map do |contact|
                properties = contact.last["properties"]
                next if properties.nil? || properties["email"].nil?
                hubspot_emails[properties["email"]["value"]] = true
              end
            end
            hubspot_emails.keys
          end
      end

      def groups
        result["groups"]
      end

      def groups_by_email
        @groups_by_email ||=
          users.each_with_object({}) do |user, memo|
            user["email"] && memo[user["email"]] = user["group_id"]
          end
      end

      def groups_by_id
        @groups_by_id ||= groups.group_by { |group| group["id"] }
      end

      def log(message)
        logger.info("#{self.class}: #{message}")
      end

      def score_name
        result["score_name"]
      end

      def score_id
        result["score_id"]
      end

      def update_companies
        companies =
          groups.map do |group|
            hubspot_id = group.dig("traits", "hubspot_id")
            next unless hubspot_id.present? && is_number?(hubspot_id)

            Providers::Hubspot::GroupToCompany.new(
              group: group, hubspot_id: hubspot_id, score_name: score_name,
            ).call
          end.compact

        log("Hubspot company sync total_groups=#{groups.size} updated_accounts=#{companies.size} score_id=#{score_id}")

        companies.each_slice(100) do |batch|
          res = client.update_companies(batch)
          increase_throttle_limit if res
          connection_history.upsert_successful_accounts(batch.length) if res
        end
      rescue ::Faraday::ClientError => e
        log("failed to update companies in Hubspot: ClientError status_code=#{e&.response&.dig(:status)} first_company=#{companies&.first}")
        # connection_history.upsert_failed_accounts(batch.length) if res #NEED TO FIGURE OUT A WAY TO GET UNSYNCED COMPANIES
        decrease_throttle_limit
      end

      def update_users
        contacts =
          users.map do |user|
            Providers::Hubspot::UserToContact.new(
              score_name: score_name, user: user,
            ).call
          end.compact

        contacts = contacts.filter { |u| u[:email].present? }

        log("Hubspot contact sync total_users=#{users.size} updated_contacts=#{contacts.size} score_id=#{score_id}")

        contacts.each_slice(100) do |batch|
          res = client.update_contacts(batch)
          increase_throttle_limit if res
          connection_history.upsert_successful_contacts(batch.length) if res
        end
      rescue ::Faraday::ClientError => e
        log("failed to update contacts in Hubspot: ClientError status_code=#{e&.response&.dig(:status)} first_contact=#{contacts&.first}")
        decrease_throttle_limit
        # connection_history.upsert_failed_contacts(batch.length) if res #NEED TO FIGURE OUT A WAY TO GET UNSYNCED CONTACTS
      end

      def increase_throttle_limit
        Providers::Hubspot::JobThreshold.new(result["product_id"]).increase_limit
      end

      def decrease_throttle_limit
        Providers::Hubspot::JobThreshold.new(result["product_id"]).decrease_limit
      end

      def users
        result["users"]
      end

      def users_by_group_id
        @users_by_group_id ||=
          users.each_with_object({}) do |user, memo|
            user["email"] && user["group_id"].present? &&
              memo[user["group_id"]] = user["email"]
          end
      end

      def is_number?(str)
        true if Float(str) rescue false
      end
  end
end
