module Providers
  module Hubspot
    # Public: This class provides a way to map the results of a group
    #         query to a format specified by the Hubspot API.
    class GroupToCompany
      def initialize(group:, hubspot_id:, score_name:)
        self.group = group.symbolize_keys
        self.hubspot_id = hubspot_id
        self.score_name = score_name.parameterize.underscore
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
      #         We currently define the required properties inside this
      #         method, but it may be that we need to store them somewhere
      #         else in order to handle the initial creation of the
      #         properties as well as the ongoing update calls.
      #
      # Returns a Hash
      def call
        {
          objectId: hubspot_id,
          properties: [
            { name: "#{prefix}_engagement_score".to_sym, value: group[:score] },
            { name: "#{prefix}_activation_rate".to_sym, value: group[:activation_rate] },
            { name: "#{prefix}_adoption_rate".to_sym, value: group[:adoption_rate_recent] }
          ]
        }
      end

      private

      attr_accessor :group, :hubspot_id, :score_name

      def prefix
        "sherlock_#{score_name}"
      end
    end
  end
end
