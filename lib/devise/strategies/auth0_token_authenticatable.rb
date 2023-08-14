require "devise/strategies/base"
require_relative "../../json_web_token"

module Devise
  module Strategies
    # Public: A strategy to use a JWT provided by Auth0.
    #
    #         Auth0 have an ID Token format that we use here to identify
    #         the user making the request.
    #
    #         The presence of a valid JWT means they have successfully
    #         authenticated via an auth flow. So at this stage we can
    #         decode the token to retrieve the user details and perform
    #         the request using that information.
    class Auth0TokenAuthenticatable < Base
      # Public: Fetch the user using the ID provided in the token payload.
      #
      # Return User
      def authenticate!
        resource = mapping.to.find(id)
        success!(resource)
      end

      # Public: Flag for whether this strategy should use session storage.
      #
      #         For this strategy we want each request to be stateless and
      #         so turn of the session storage here, rather than rely on
      #         it being passed as an option, which is easily missed.
      #
      # Return Boolean
      def store?
        false
      end

      # Public: Determines if this strategy is valid for the current request.
      #
      # Return Boolean
      def valid?
        request.authorization&.starts_with?("Bearer")
      end

      private

        def id
          payload["sub"].split("|").last.to_i
        end

        def payload
          @payload ||= JsonWebToken.verify(token).first
        end

        def token
          request.authorization.match(/^Bearer (.*)/i)[1]
        end
    end
  end
end
