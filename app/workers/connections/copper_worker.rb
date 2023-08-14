require_relative "../../services/providers/hubspot/user_to_contact"

module Connections
  # Public: Sync tracked user and group details to a matching Copper objects.
  #
  #         We want to keep Sherlock and Copper in sync. This worker
  #         is responsible sending matched users and groups to Copper
  #         via their API.
  #         NOTE The matching (data-in) process is handled by the
  #              CopperCompanyAndPeopleTraitsWorker.
  class CopperWorker
    include Sidekiq::Worker
    include Sidekiq::Throttled::Worker
    include Enrichment

    COPPER_2928_PRODUCT_ID = 974

    sidekiq_options queue: :copper,
                    retry: 2

    # Allow maximum jobs being processed within 1 minute window.
    #
    # The public limit for Copper's API rate limit is 180 req/min
    # however the internal limit for 2928 is 500 req/min.
    #
    # As a starting point, the 2928 limit is arbitrarily being placed arbitrarily
    # below the rate limit, for two reasons:
    #
    # (1) CopperWorker must share resources with CopperCompanyAndPeopleTraitsWorker.
    #
    # (2) There is a hypothesis that every time a record is updated in 2928, which
    #     triggers a sync to Boomi; if true, updates to 2928 will create 2x the load.
    #
    # @key_suffix applies limit at the Sherlock Product level (e.g. throttling is not
    #   aggregated across all Sherlock customers).
    #
    sidekiq_throttle({
      concurrency: {
        limit: 10
      },
      threshold: {
        limit: ->(result) do
          Providers::Copper::JobThreshold.new(result["product_id"]).current_limit
        end,
        period:     1.minute,
        key_suffix: ->(result) { result["product_id"] }
      }
    })

    def perform(result)
      self.result = result
      self.mapper = Providers::TraitMapper.traits_for_score(score_name, prefix: true)
      create_client
      check_setup

      if Providers::Copper::Helper.bulk_api_enabled?
        process_bulk_request
      else
        process_requests
      end
    end

    private

      attr_accessor :client, :result, :fields, :mapper, :api_token, :payload

      def process_bulk_request
        generate_bulk_update_attrs
        send_bulk_update

        log("CopperWorker product_id=#{result['product_id']} response=#{@response.to_s} failures=#{@failures.to_s}")
      end

      def process_requests
        users.each do |user|
          update_user(user)
        end

        groups.each do |group|
          update_group(group)
        end

        log("CopperWorker success product_id=#{result['product_id']} user_id=#{users.first&.dig('id')} group_id=#{groups.first&.dig('id')}")
      end

      def score_name
        result["score_name"]
      end

      def create_client
        authorization =
          ConnectionAuthorization.find(result["connection_authorization_id"])

        self.client =
          Providers::Copper::Client.new(
            api_token: authorization.credentials["api_token"],
            email: authorization.credentials["email"]
          )

        self.api_token = authorization.credentials["api_token"]
      end

      # Caching the response from Copper::CheckSetup (it calls the Copper API).
      # Reducing the number of requests is helpful -- this job runs frequently
      # and in high volume.
      #
      def check_setup
        @fields = Rails.cache.fetch("copper/#{score_name}", skip_nil: true, expires_in: 12.hours) do
          Providers::Copper::CheckSetup.run(
            client: client, score_name: score_name
          )
        end
      end

      def generate_bulk_update_attrs
        @payload = []
        klass = Providers::Copper::Helper.to(entity_type)
        entities.each do |entity|
          next unless (id = copper_id(entity))

          to = klass.new(
            score_name: score_name,
            fields:     fields,
            entity:     entity,
            copper_id:  id,
          ).call

          @payload << to
        end
      end

      def send_bulk_update
        connection_history_entity = entity_type == "groups" ? "accounts" : "contacts"

        client_method = Providers::Copper::Helper.client(entity_type)
        api_resource  = Providers::Copper::Helper.endpoint(entity_type)
        @response     = client.send(client_method.to_sym, {
          "#{api_resource}": payload
        })

        if (@failures = @response.select { |r| r["success"] == false }).present?
          log("CopperWorker Error entity=#{client_method} failures=#{@failures.try(:to_s)}")
        end

        increase_throttle_limit
        connection_history.send("upsert_successful_#{connection_history_entity}".to_sym)
      rescue ::Faraday::ClientError => e
        decrease_throttle_limit
        connection_history.send("upsert_failed_#{connection_history_entity}".to_sym)
        log("CopperWorker ClientError company_id=#{company['id']} status_code=#{e&.response&.dig(:status)}")
      end

      def update_group(group)
        id = copper_id(group)
        return unless id

        company = Providers::Copper::GroupToCompany.new(
          entity: group,
          copper_id: id,
          fields: fields,
          score_name: score_name
        ).call
        connection_history.upsert_successful_contacts
        increase_throttle_limit if client.update_company(id, company)
      rescue ::Faraday::ResourceNotFound
        connection_history.upsert_failed_contacts
        log("failed to update group in copper: 404 NOT FOUND company_id=#{company['id']} copper_id=#{id}")
      rescue ::Faraday::ClientError => e
        connection_history.upsert_failed_contacts
        log("failed to update group in copper: ClientError company_id=#{company['id']} copper_id=#{id} status_code=#{e&.response&.dig(:status)}")
        decrease_throttle_limit
      end

      def update_user(user)
        id = copper_id(user)
        return unless id
        update_copper_entity(user)
      end

      def update_copper_entity(user)
        is_lead = user.dig("traits", "copper_entity_type") == "lead"

        if is_lead
          update_lead(user)
        else
          update_person(user)
        end
      end

      def update_lead(user)
        id = copper_id(user)
        return unless id

        lead = Providers::Copper::UserToLead.new(
          score_name: score_name,
          entity: user,
          user_id: id,
          fields: fields,
        ).call
        connection_history.upsert_successful_contacts
        increase_throttle_limit if client.update_lead(id, lead)
      rescue ::Faraday::ResourceNotFound
        log("failed to update lead in copper: 404 NOT FOUND user_id=#{user['id']} copper_id=#{id}")
        connection_history.upsert_failed_contacts
        unset_copper_user(user)
      rescue ::Faraday::ClientError => e
        log("failed to update lead in copper: ClientError user_id=#{user['id']} copper_id=#{id} status_code=#{e&.response&.dig(:status)}")
        connection_history.upsert_failed_contacts
        decrease_throttle_limit
      end

      def update_person(user)
        id = copper_id(user)
        return unless id

        person = Providers::Copper::UserToPerson.new(
          score_name: score_name,
          entity: user,
          user_id: id,
          fields: fields,
        ).call
        connection_history.upsert_successful_contacts
        increase_throttle_limit if client.update_person(id, person)
      rescue ::Faraday::ResourceNotFound
        log("failed to update person in copper: 404 NOT FOUND user_id=#{user['id']} copper_id=#{id}")
        unset_copper_user(user)
        connection_history.upsert_failed_contacts
      rescue ::Faraday::ClientError => e
        log("failed to update person in copper: ClientError user_id=#{user['id']} copper_id=#{id} status_code=#{e&.response&.dig(:status)}")
        connection_history.upsert_failed_contacts
        decrease_throttle_limit
      end

      def decrease_throttle_limit
        Providers::Copper::JobThreshold.new(result["product_id"]).decrease_limit
      end

      def increase_throttle_limit
        Providers::Copper::JobThreshold.new(result["product_id"]).increase_limit
      end

      def unset_copper_user(user)
        # Faraday::ResourceNotFound suggests the Lead no longer exists, possibly
        # because it was converted to a Contact (Person). And so we remove the
        # existing Copper traits which were mapped to the Lead. During next sync
        # the system will search Copper for a matching Contact.
        #
        tracker = Providers::Sherlock.new(api_token)
        tracker.update_user(user["tracking_id"], unset_copper_traits)
      end

      def copper_id(subject)
        id = subject.dig("traits", "copper_id")
        id.present? && is_number?(id) && id
      end

      def updates(subject, fields)
        attrs = custom_attributes_for(score_name, subject)
        attrs.each_with_object([]) do |(k, v), list|
          field = fields.detect { |f| f["name"] == k.titleize }
          next unless field.present?

          list.push({
            custom_field_definition_id: field["id"],
            value: v
          })
        end.compact
      end

      def connection_history
        ConnectionHistory.find_by_id(result["connection_history_id"])
      end

      def users
        @users ||= result["users"]
      end

      def groups
        @groups ||= result["groups"]
      end

      def entities
        @entities ||= result["entities"]
      end

      def entity_type
        @entity_type = result["entity_type"]
      end

      def score_name
        @score_name ||= result["score_name"]
      end

      def log(message)
        logger.info("#{self.class}: #{message}")
      end

      def is_number?(str)
        true if Float(str) rescue false
      end

      def unset_copper_traits
        {
          copper_id:          nil,
          copper_entity_type: nil,
          copper_profile_url: nil
        }
      end
  end
end
