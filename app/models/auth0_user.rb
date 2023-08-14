# Public: A wrapper around the Auth0 client that allows us to fetch the
#         user details via the Auth0 API.
class Auth0User
  def initialize(user_id)
    self.user_id = user_id
  end

  # Public: Get the tokens for a given identity provider.
  #
  # provider - String of the identity provider name, eg. google-oauth2.
  #
  # Returns a Hash of tokens
  def tokens(provider)
    identity = identities.find do |identity|
      identity["provider"] == provider
    end
    if identity
      return {
        access_token: identity["access_token"],
        refresh_token: identity["refresh_token"]
      }
    end
    {}
  end

  # Public: Fetch the identity providers associated with the user
  #         on Auth0.
  #
  #         Auth0 stores a record of each identity provider connected
  #         to a user account. This includes the access_token that we
  #         use to interact with those 3rd party APIs.
  #
  # Returns Array of Objects
  def identities
    user["identities"]
  end

  private

    attr_accessor :user_id

    def client
      @client ||= Auth0Client.new(
        client_id: ENV["AUTH0_MANAGEMENT_CLIENT_ID"],
        client_secret: ENV["AUTH0_MANAGEMENT_CLIENT_SECRET"],
        domain: ENV["AUTH0_MANAGEMENT_DOMAIN"]
      )
    end

    def user
      @user ||= client.user(user_id)
    end
end
