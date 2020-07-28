class RefreshAllHubspotTraitsWorker
  include Sidekiq::Worker

  def perform
    Product.active.with_connection(:hubspot).each do |product|
      credentials =
        product.connection_authorizations.active_credentials(:hubspot)
      return unless credentials
      Connections::HubspotAllUsersTraitsWorker.perform_async(
        credentials: credentials,
        product_id: product.id
      )
    end
  end
end
