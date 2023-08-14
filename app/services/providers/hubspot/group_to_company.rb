module Providers
  module Hubspot
    # Public: This class provides a way to map the results of a group
    #         query to a format specified by the Hubspot API.
    class GroupToCompany
      def initialize(group:, hubspot_id:, score_name:, mapper: Providers::TraitMapper)
        self.group = group.symbolize_keys
        self.hubspot_id = hubspot_id
        self.traits = mapper.traits_for_score(score_name).select do |trait|
          trait[:scope] == :all || trait[:scope] == :company
        end
      end

      # Public: Convert a tracked group into a format specified by the
      #         Hubspot API.
      #
      #         When batch updating `Company` records in Hubspot, the
      #         API requires an array of objects with an `objectId`
      #         and an array of properties to associate with that company.
      #
      #         The properties need to be a JSON object containing a
      #         key, `name`, that specifies the ID of the property,
      #         and `value` to hold the actual value we want to associate
      #         with that company.
      #
      #         Note that because you can sync multiple scoring profiles
      #         to Hubspot, we use the score name as a prefix on the
      #         property for uniqueness.
      #
      # Returns a Hash
      def call
        {
          objectId: hubspot_id,
          properties: traits_to_properties
        }
      end

      private

        attr_accessor :group, :hubspot_id, :traits

        def traits_to_properties
          traits.map do |trait|
            {
              name: trait[:name].downcase,
              value: trait[:value].call(group)
            }
          end
        end
    end
  end
end
