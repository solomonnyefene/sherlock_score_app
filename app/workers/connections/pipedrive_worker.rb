require_relative "../../services/providers/hubspot/user_to_contact"

module Connections
  # Public: Sync tracked user and group details to a matching Pipedrive objects.
  #
  #         We want to keep Sherlock and Pipedrive in sync. This worker
  #         is responsible for managing the process of fetching
  #         tracked user data and sending it to Pipedrive via their
  #         API.
  class PipedriveWorker
    include Sidekiq::Worker
    include Enrichment

    sidekiq_options queue: :background

    def perform(result)
      self.result = result
      create_client
      check_pipedrive_setup

      users.each do |user|
        update_user(user)
      end

      groups.each do |group|
        update_group(group)
      end
    end

    private

      attr_accessor :client, :result, :person_fields, :organization_fields

      def create_client
        authorization =
          ConnectionAuthorization.find(result["connection_authorization_id"])

        self.client =
          Providers::Pipedrive::Client.new(
            access_token: authorization.credentials["access_token"],
            expires_at: authorization.credentials["expires_at"],
            refresh_token: authorization.credentials["refresh_token"],
            company_domain: authorization.metadata["company_domain"]
          )
      end

      def check_pipedrive_setup
        setup = Providers::Pipedrive::CheckSetup.run(
          client: client, score_name: result["score_name"]
        )

        @person_fields = setup[:person_fields]
        @organization_fields = setup[:organization_fields]
      end

      def update_group(group)
        org = client.fetch_organization_by_name(group["name"])
        return unless org.present?
        client.update_organization(
          org["id"],
          updates(group, organization_fields)
        )
        connection_history.upsert_successful_accounts
      rescue => e
        log("failed to update organization in pipedrive - group_id=#{group['id']} pipedrive_id=#{org.present? && org['id']} err=#{e.message}")
        connection_history.upsert_failed_accounts
      end

      def update_user(user)
        person = client.fetch_person_by_email(user["email"])
        return unless person.present?

        client.update_person(
          person["id"],
          updates(user, person_fields)
        )
        connection_history.upsert_successful_contacts
      rescue => e
        log("failed to update person in pipedrive - user_id=#{user['id']} pipedrive_id=#{person.present? && person['id']} err=#{e.message}")
        connection_history.upsert_failed_contacts
      end

      def updates(subject, fields)
        attrs = custom_attributes_for(score_name, subject)
        attrs.each_with_object({}) do |(k, v), h|
          field = fields.detect { |f| f["name"] == k.titleize }
          next unless field.present?

          h[field["key"]] = v
        end
      end

      def users
        @users ||= result["users"]
      end

      def connection_history
        ConnectionHistory.find_by_id(result["connection_history_id"])
      end

      def groups
        @groups ||= result["groups"]
      end

      def score_name
        @score_name ||= result["score_name"]
      end

      def log(message)
        logger.info("#{self.class}: #{message}")
      end
  end
end
