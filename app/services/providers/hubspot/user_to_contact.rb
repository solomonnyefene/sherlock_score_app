module Providers
  module Hubspot
    # Public: This class provides a way to map the results of a user
    #         query to a format specified by the Hubspot API.
    class UserToContact
      def initialize(score_name:, user:)
        self.score_name = score_name.parameterize.underscore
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
            { property: "#{prefix}_engagement_score".to_sym, value: user[:score] },
            { property: "#{prefix}_activation_rate".to_sym, value: user[:activation_rate] },
            { property: "#{prefix}_adoption_rate".to_sym, value: user[:adoption_rate_recent] }
          ]
        }
      end

      private

      attr_accessor :score_name, :user

      def prefix
        "sherlock_#{score_name}"
      end
    end
  end
end
