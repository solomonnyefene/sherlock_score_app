class RefreshAllPipedriveTraitsWorker
  include Sidekiq::Worker

  def perform
    Product.active.with_connection(:pipedrive).each do |product|
      auth =
        product.connection_authorizations
        .includes(:connections)
        .where(connections: { active: true }, integration: 'pipedrive')
        .last
      next unless auth.present?

      Connections::PipedriveTraitsWorker.perform_async(
        credentials: auth.credentials,
        metadata: auth.metadata,
        product_id: product.id
      )
    end
  end
end
