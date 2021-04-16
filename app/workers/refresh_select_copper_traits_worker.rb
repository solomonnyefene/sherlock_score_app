class RefreshSelectCopperTraitsWorker
  include Sidekiq::Worker

  def perform(product_ids)
    Product.active.with_connection(:copper).each do |product|
      next unless product_ids.include?(product.id)

      auth =
        product.connection_authorizations
        .includes(:connections)
        .where(connections: { active: true }, integration: 'copper')
        .last
      next unless auth&.credentials.present?

      Connections::CopperTraitsWorker.perform_async(
        credentials: auth.credentials,
        metadata: auth.metadata || {},
        product_id: product.id
      )

      # Temp log this job to get visibility on frequency and time of day.
      log("RefreshSelectCopperTraitsWorker success product_id=#{product.id}")
    end
  end
end
