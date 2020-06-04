class RefreshSelectScoresWorker
  include Sidekiq::Worker

  def perform(product_ids)
    Product.find(product_ids).active.each do |product|
      product.scores.each do |score|
        RefreshWorker.perform_async(score.id)
      end
    end
  end
end
