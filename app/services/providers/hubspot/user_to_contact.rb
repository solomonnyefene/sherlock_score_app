module Providers
  module Hubspot
    # Public: This class provides a way to map the results of a user
    #         query to a format specified by the Hubspot API.
    class UserToContact
      def initialize(score_name:, mapper: Providers::TraitMapper, user:)
        self.traits = mapper.traits_for_score(score_name).select do |trait|
          trait[:scope] == :all || trait[:scope] == :contact
        end
        self.user = user.symbolize_keys
      end

      # Public: Convert a tracked user into a format specified by the
      #         Hubspot API.
      #
      #         When batch updating `Contact` records in Hubspot, the
      #         API requires an array of objects with an identifying
      #         field, ie. email or VID, and then an array of properties
      #         to associate with that contact.
      #
      #         The properties need to be a JSON object containing a
      #         key, `property`, that specifies the ID of the property,
      #         and `value` to hold the actual value we want to associate
      #         with that contact.
      #
      #         Note that because you can sync multiple scoring profiles
      #         to Hubspot, we use the score name as a prefix on the
      #         property for uniqueness.
      #
      # Returns a Hash
      def call
        {
          email: user[:email],
          properties: traits_to_properties
        }
      end

      private

        attr_accessor :traits, :user

        def traits_to_properties
          traits.map do |trait|
            {
              property: trait[:name].downcase,
              value: trait[:value].call(user)
            }
          end
        end
    end
  end
end
