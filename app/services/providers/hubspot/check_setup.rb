module Providers
  module Hubspot
    # Public: Verify the Hubspot setup for the provided account.
    #
    #         Before syncing data, we need to ensure that the
    #         required property group and properties are created
    #         on Hubspot otherwise our sync calls will receive
    #         an error.
    class CheckSetup
      def self.run(client:, score_name:)
        new(client: client, score_name: score_name).run
      end

      def initialize(client:, score_name:)
        self.client = client
        self.score_name = score_name
      end

      def run
        create_missing_property_group unless required_property_group_is_present?
        create_missing_properties unless required_properties_are_present?
        create_missing_company_property_group unless required_company_property_group_is_present?
        create_missing_company_properties unless required_company_properties_are_present?
        true
      end

      private

        attr_accessor :client, :score_name

        def create_missing_company_property_group
          client.create_company_property_group
        end

        def create_missing_company_properties
          missing_company_properties.each do |missing_property|
            client.create_company_property(
              display_name: required_company_properties[missing_property][:display_name],
              name: missing_property.sub("sherlock_", ""),
              type: required_company_properties[missing_property][:type]
            )
          end
        end

        def create_missing_property_group
          client.create_property_group
        end

        def create_missing_properties
          missing_properties.each do |missing_property|
            result = client.create_property(
              display_name: required_contact_properties[missing_property][:display_name],
              name: missing_property.sub("sherlock_", ""),
              type: required_contact_properties[missing_property][:type]
            )
            if (result && result["status"] == "error")
              Sentry.capture_message(result["message"], level: :error)
            end
          end
        end

        def existing_company_properties
          @existing_company_properties ||= client.find_all_company_properties
        end

        def existing_properties
          @existing_properties ||= client.find_all_properties
        end

        def missing_company_properties
          required_company_properties.keys.reject do |property|
            existing_company_properties.include?(property)
          end
        end

        def missing_properties
          required_contact_properties.keys.reject do |property|
            existing_properties.include?(property)
          end
        end

        def required_contact_properties
          required_properties([:all, :contact])
        end

        def required_company_properties
          required_properties([:all, :company])
        end

        def required_properties(scopes)
          Providers::TraitMapper.traits_for_score(score_name).each_with_object({}) do |trait, traits|
            next unless scopes.include?(trait[:scope])
            traits[trait[:name].downcase!] = trait
          end
        end

        def required_company_property_group_is_present?
          client.find_all_company_property_groups.include?("sherlock")
        end

        def required_company_properties_are_present?
          missing_company_properties.empty?
        end

        def required_properties_are_present?
          missing_properties.empty?
        end

        def required_property_group_is_present?
          client.find_all_property_groups.include?("sherlock")
        end
    end
  end
end
