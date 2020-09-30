class RefreshSelectPipedriveTraitsWorker
  include Sidekiq::Worker

  def perform(product_ids)
    Product.active.with_connection(:pipedrive).each do |product|
      next unless product_ids.include?(product.id)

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
