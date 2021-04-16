class RefreshAllCopperTraitsWorker
  include Sidekiq::Worker

  def perform
    Product.active.with_connection(:copper).each do |product|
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
      logger.info("RefreshAllCopperTraitsWorker success product_id=#{product.id}")
    end
  end
end
