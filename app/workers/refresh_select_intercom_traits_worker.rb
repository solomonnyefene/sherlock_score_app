class RefreshSelectIntercomTraitsWorker
  include Sidekiq::Worker

  def perform(product_ids)
    Product.active.with_connection(:intercom).each do |product|
      next unless product_ids.include?(product.id)

      credentials =
        product.connection_authorizations.active_credentials(:intercom)
      Connections::IntercomAllUsersTraitsWorker.perform_async(
        access_token: credentials['access_token'],
        product_id: product.id
      )
    end
  end
end
