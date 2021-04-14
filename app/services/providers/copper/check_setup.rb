module Providers
  module Copper
    # Public: Verify the Copper setup for the provided account.
    #
    #         Before syncing data, we need to ensure that the
    #         required custom fields are created
    #         on Copper otherwise our sync calls will receive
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
        create_missing_fields unless required_fields_are_present?
        @existing_fields.each_with_object({}) do |field, fields|
          fields[field['name']] = field['id']
        end
      end

      private

      attr_accessor :client, :score_name

      INTERNAL_TYPES_COPPER_TYPES = {
        string: 'Text',
        number: 'Float'
      }

      def create_missing_fields
        missing_fields.each do |missing|
          new_field = client.create_custom_field(
            name: required_fields[missing][:display_name],
            data_type: INTERNAL_TYPES_COPPER_TYPES[required_fields[missing][:type]],
            available_on: available_on(required_fields[missing][:scope])
          )
          @existing_fields.push(new_field)
        end
      end

      def available_on(scope)
        case scope.to_s
        when 'company', 'lead', 'person' then [scope.to_s]
        when 'user' then %w[lead person] # `user` scope was created in Providers::TraitMapper
        else %w[company lead person]
        end
      end

      def existing_fields_names
        existing_fields.map do |field|
          field['name']
        end
      end

      def existing_fields
        @existing_fields ||= client.fetch_all_custom_fields
      end

      def missing_fields
        required_fields.keys.reject do |property|
          existing_fields_names.include?(property)
        end
      end

      def required_fields
        Providers::TraitMapper.traits_for_score(score_name, prefix: true).each_with_object({}) do |trait, traits|
          traits[trait[:display_name]] = trait
        end
      end

      def required_fields_are_present?
        missing_fields.empty?
      end
    end
  end
end
