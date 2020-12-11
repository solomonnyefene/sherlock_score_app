module Providers
  module Copper
    # Public: This class provides a way to map the results of a group
    #         query to a format specified by the Copper API.
    class GroupToCompany
      def initialize(group:, copper_id:, score_name:, mapper: Providers::TraitMapper, fields:)
        self.group = group.symbolize_keys
        self.copper_id = copper_id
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
        {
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
