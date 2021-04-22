class RefreshSelectScoresWorker
  include Sidekiq::Worker

  def perform(product_ids)
    Product.active.find(product_ids).each do |product|
      RefreshWorker.perform_async(product.scores.ids)
    end
  end
end
