class RefreshSelectConnectionsWorker
  include Sidekiq::Worker

  def perform(product_ids)
    Product.find(product_ids).active.each do |product|
      product.scores.each do |score|
        Connections::RefreshWorker.perform_async({ score_id: score.id })
      end
    end
  end
end
