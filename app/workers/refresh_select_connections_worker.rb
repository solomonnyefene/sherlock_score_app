class RefreshSelectConnectionsWorker
  include Sidekiq::Worker

  def perform(product_ids)
    Product.active.find(product_ids).each do |product|
      product.scores.each do |score|
        Connections::RefreshWorker.perform_async({ score_id: score.id })
      end
    end
  end
end
