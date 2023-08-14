module Providers
  module Copper
    # Public: Verify the Copper setup for the provided account.
    #
    #         Helper to organize the transformation of RefreshWorker query
    #         results data into Copper Dev API compatible objects.
    class Helper
      ENTITY_TYPES = ["leads", "users", "groups"].freeze

      UPDATES_PER_ENTITY = {
        leads:  10,
        users:  10,
        groups: 10,
      }.with_indifferent_access.freeze

      TO_MAPPING = {
        leads:  Providers::Copper::UserToLead,
        users:  Providers::Copper::UserToPerson,
        groups: Providers::Copper::GroupToCompany,
      }.with_indifferent_access.freeze

      CLIENT_MAPPING = {
        leads:  :update_leads,
        users:  :update_persons,
        groups: :update_companies,
      }.with_indifferent_access.freeze

      ENDPOINT_MAPPING = {
        leads:  "leads",
        users:  "people",
        groups: "companies",
      }.with_indifferent_access.freeze

      attr_accessor :groups, :seen, :leads, :persons, :params

      def initialize(params)
        @seen       = Set.new
        @params     = params
        @groups     = []
        @leads      = []
        @persons    = []
      end

      def filter_entities_for_sync!
        partition_leads_from_users!
        filter_groups!
      end

      # This method has been further extended to partition users into
      # contacts and leads.
      #
      # For the Copper 2928 sync: in Sherlock, there can be multiple users
      # associated with a single email address. However in Copper 2928 the
      # email address is a unique ID and there is currently no way to track
      # this one-to-many relationship in the custom fields.
      #
      def partition_leads_from_users!
        params["users"].each do |entity|
          next if entity.dig("traits", "copper_id").blank? ||
                    ((email = entity["email"]).present? && seen.include?(email))

          case entity.dig("traits", "copper_entity_type")
          when "lead"
            leads << entity
          when "contact"
            persons << entity
          end

          seen.add email
        end
      end

      def filter_groups!
        params["groups"].each do |entity|
          next if entity.dig("traits", "copper_id").blank?

          groups << entity
        end
      end

      # Papertrail logs show that the CopperWorker is running 6 to 8 times per 24 hours.
      # The cause is likely multiple lambda functions are triggering these refreshes. The
      # real fix is to rationalize the timing of those functions. However since those
      # lambdas serve additional integrations beyond Copper, for the interim we will
      # simply check if the Copper sync has already run within the desired period.
      #
      # If the job previously ran, skip the update. If not, run the job and update cache
      # with the current timestamp.
      #
      # We are performing this check at the user/group level (rather than the job level)
      # in the even the job crashes mid-cycle and gets retried by Sidekiq (i.e, in the
      # event that some users were updated in Copper while others were not).
      #
      def previously_enqueued_this_period?(entities, entity_type)
        entity_id   = entities.last.dig("id")
        entity_type = entities.last.dig("traits", "copper_entity_type")
        return false unless entity_id && entity_type

        cache_key = "#{entity_type}:#{entity_id}"
        last_sync = Time.at(Rails.cache.read(cache_key).to_i)
        now       = Time.now

        # was already enqueued this period
        return true if (now - last_sync) < 10.hours

        # was not enqueued this period
        Rails.cache.write(cache_key, now, expires_in: 1.day)
        false
      end

      def self.entity_types(index)
        ENTITY_TYPES[index]
      end

      def self.bulk_api_enabled?
        Connections::RefreshWorker::ENABLE_COPPER_BULK_API
      end

      def self.client(entity_type)
        CLIENT_MAPPING[entity_type]
      end

      def self.to(entity_type)
        TO_MAPPING[entity_type]
      end

      def self.endpoint(entity_type)
        ENDPOINT_MAPPING[entity_type]
      end

      def self.updates_per_entity(entity_type)
        UPDATES_PER_ENTITY[entity_type]
      end
    end
  end
end
