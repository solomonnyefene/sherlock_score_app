class RefreshAllIntercomTraitsWorker
  include Sidekiq::Worker

  def perform
    Product.active.with_connection(:intercom).each do |product|
      credentials =
        product.connection_authorizations.active_credentials(:intercom)
      Connections::IntercomAllUsersTraitsWorker.perform_async(
        access_token: credentials['access_token'],
        product_id: product.id
      )
    end
  end
end
