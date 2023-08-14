module Providers
  module Pipedrive
    # Public: Verify the Pipedrive instance includes custom Person and Org fields for the score
    # in context. Failing to create the custom fields will result in an error when pushing data downstream.
    #
    # https://pipedrive.readme.io/docs/core-api-concepts-custom-fields
    #
    # NOTE This can be improved in a couple of ways but it works for now.
    #
    # First, if multiple PipedriveWorker instances are running for the same Pipedrive instance there
    # will be a race to create new custom fields - you could end up with duplicates as Pipedrive doesn't
    # treat custom field names as unique. We can get ourselves in this situation if
    #   (a) multiple Sherlock accounts are connected to the same Pipedrive instance AND share common
    #       scoring profile names
    #   (b) a single Sherlock account has multiple PipedriveWorker instances running due to retries or bugs.
    #
    # Running into this race condition is unlikely but as the Pipedrive integration gain adoption we should
    # solve this with a distribued mutex (e.g.; redlock).
    #
    # Second, this setup is a one-off thing for each scoring profile that's toggled on for Pipedrive. It's a waste
    # resources to send these requests once all the required fields exist for a given scoring profile name. We could
    # cache Sherlock-related custom fields by <Pipedrive instance, scoring profile name> once we know all required
    # fields exist. This is overkill to begin but worth implementing as the integration grows.
    #
    class CheckSetup
      include Connections::Enrichment

      def self.run(client:, score_name:)
        new(client: client, score_name: score_name).run
      end

      def initialize(client:, score_name:)
        self.client = client
        self.score_name = score_name
      end

      def run
        create_missing_person_fields unless required_person_fields_are_present?
        create_missing_organization_fields unless required_organization_fields_are_present?
        {
          person_fields: existing_person_fields,
          organization_fields: existing_organization_fields
        }
      end

      private

        attr_accessor :client, :score_name

        INTERNAL_TYPES_PIPEDRIVE_TYPES = {
          String => "text",
          Float => "double"
        }

        def create_missing_person_fields
          missing_person_fields.each do |missing_field|
            new_field = client.create_person_field(
              name: missing_field,
              type: INTERNAL_TYPES_PIPEDRIVE_TYPES[required_fields[missing_field]]
            )
            @existing_person_fields.push(new_field)
          end
        end

        def create_missing_organization_fields
          missing_organization_fields.each do |missing_field|
            new_field = client.create_organization_field(
              name: missing_field,
              type: INTERNAL_TYPES_PIPEDRIVE_TYPES[required_fields[missing_field]]
            )
            @existing_organization_fields.push(new_field)
          end
        end

        def existing_person_field_names
          existing_person_fields.map do |field|
            field["name"]
          end
        end

        def existing_person_fields
          @existing_person_fields ||= client.fetch_all_person_fields
        end

        def existing_organization_fields_names
          existing_organization_fields.map do |field|
            field["name"]
          end
        end

        def existing_organization_fields
          @existing_organization_fields ||= client.fetch_all_organization_fields
        end

        def missing_person_fields
          required_fields.keys.reject do |field|
            existing_person_field_names.include?(field)
          end
        end

        def missing_organization_fields
          required_fields.keys.reject do |field|
            existing_organization_fields_names.include?(field)
          end
        end

        def required_person_fields_are_present?
          missing_person_fields.empty?
        end

        def required_organization_fields_are_present?
          missing_organization_fields.empty?
        end

        def required_fields
          @required_fields ||=
            custom_attribute_types_for(score_name).transform_keys { |k| k.titleize  }
        end
    end
  end
end
