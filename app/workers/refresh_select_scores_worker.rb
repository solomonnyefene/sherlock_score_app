class RefreshSelectScoresWorker
  include Sidekiq::Worker

  def perform(product_ids)
    Product.active.find(product_ids).each do |product|
      score_ids = product.scores.ids
      next if score_ids.blank?
      RefreshWorker.perform_async(score_ids)
    end
  end
end
