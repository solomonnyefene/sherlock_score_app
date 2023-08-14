module Providers
  module Copper
    # Public: This class provides a way to map the results of a user
    #         query to a format specified by the Copper API.
    class UserToPerson
      def initialize(score_name:, mapper: Providers::TraitMapper, entity:, fields:, copper_id: nil)
        self.fields = fields
        self.user = entity.symbolize_keys
        # `copper_id` is required for Copper's Bulk Dev API; if nil, do not convert to 0.
        self.copper_id = copper_id&.to_i
        self.traits = mapper
          .traits_for_score(score_name, prefix: true)
          .filter do |trait|
            [:all, :person, :user].include?(trait[:scope])
          end
      end

      # Public: Convert a tracked user into a format specified by the
      #         Copper API.
      #
      # Returns a Hash
      def call
        return {
          custom_fields: traits_to_fields
        } unless Helper.bulk_api_enabled?

        {
          id: copper_id,
          custom_fields: traits_to_fields
        }
      end

      private

        attr_accessor :copper_id, :traits, :user, :fields

        def traits_to_fields
          traits.map do |trait|
            field_id = fields[trait[:display_name]]
            {
              custom_field_definition_id: field_id,
              value: trait[:value].call(user)
            }
          end
        end
    end
  end
end
