class RefreshSelectHubspotTraitsWorker
  include Sidekiq::Worker

  def perform(product_ids)
    Product.active.with_connection(:hubspot).each do |product|
      next unless product_ids.include?(product.id)

      credentials =
        product.connection_authorizations.active_credentials(:hubspot)
      Connections::HubspotAllUsersTraitsWorker.perform_async(
        credentials: credentials,
        product_id: product.id
      )
    end
  end
end
