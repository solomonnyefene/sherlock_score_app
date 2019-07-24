module Providers
  module Hubspot
    # Public: This class provides a way to map the results of a user
    #         query to a format specified by the Hubspot API.
    class UserToContact
      def initialize(user)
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
      #         We currently define the required properties inside this
      #         method, but it may be that we need to store them somewhere
      #         else in order to handle the initial creation of the
      #         properties as well as the ongoing update calls.
      #
      # Returns a Hash
      def call
        {
          email: user[:email],
          properties: [
            { property: :engagement, value: user[:score] },
            { property: :activation, value: user[:activation_rate] },
            { property: :adoption, value: user[:adoption_rate_recent] }
          ]
        }
      end

      private

      attr_accessor :user
    end
  end
end
