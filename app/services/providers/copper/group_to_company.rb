module Providers
  module Copper
    # Public: This class provides a way to map the results of a group
    #         query to a format specified by the Copper API.
    class GroupToCompany
      def initialize(entity:, copper_id:, score_name:, mapper: Providers::TraitMapper, fields:)
        self.group = entity.symbolize_keys
        # `copper_id` is required for Copper's Bulk Dev API; if nil, do not convert to 0.
        self.copper_id = copper_id&.to_i
        self.fields = fields
        self.traits = mapper
          .traits_for_score(score_name, prefix: true)
          .filter do |trait|
            [:all, :company].include?(trait[:scope])
          end
      end

      # Public: Convert a tracked group into a format specified by the
      #         Copper API.
      #
      # Returns a Hash
      def call
        return {
          custom_fields: traits_to_properties
        } unless Helper.bulk_api_enabled?

        {
          id: copper_id,
          custom_fields: traits_to_properties
        }
      end

      private

        attr_accessor :group, :copper_id, :traits, :fields

        def traits_to_properties
          traits.map do |trait|
            field_id = fields[trait[:display_name]]
            {
              custom_field_definition_id: field_id,
              value: trait[:value].call(group)
            }
          end
        end
    end
  end
end
