class RefreshSelectHubspotTraitsWorker
  include Sidekiq::Worker

  def perform(product_ids)
    Product.find(product_ids).active.with_connection(:hubspot).each do |product|
      credentials =
        product.connection_authorizations.active_credentials(:hubspot)
      Connections::HubspotAllUsersTraitsWorker.perform_async(
        credentials: credentials,
        product_id: product.id
      )
    end
  end
end
