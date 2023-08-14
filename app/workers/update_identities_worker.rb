class UpdateIdentitiesWorker
  include Sidekiq::Worker

  sidekiq_options queue: :interactive

  def perform(user_id)
    self.user = User.find(user_id)
    update
  end

  private

    attr_accessor :user

    def auth0_user
      @auth0_user ||= Auth0User.new(user_id)
    end

    def google_oauth2_scope(metadata:, tokens:)
      client = Providers::Gmail.new(**tokens.symbolize_keys)
      scope = client.send(:client).authorization.fetch_access_token["scope"]
      metadata ? metadata.merge(scope: scope) : { scope: scope }
    end

    def product
      @product ||= user.products.first
    end

    def update
      auth0_user.identities.each do |identity|
        next if identity["provider"] == "auth0"
        connection = user.connection_authorizations.find_or_create_by(
          integration: identity["provider"],
          product_id: product.id,
          user_id: user.id
        )
        @metadata = google_oauth2_scope(
          metadata: connection.metadata,
          tokens: identity.slice("access_token", "refresh_token")
        ) if identity["provider"] == "google-oauth2" && identity["refresh_token"]
        connection.update(
          credentials: identity.slice("access_token", "expires_in", "expires_at", "refresh_token"),
          metadata: @metadata
        )
      end
    end

    def user_id
      connection =
        user.connection_authorizations.where(integration: "auth0").first
      connection.metadata.dig("raw_info", "sub")
    end
end
