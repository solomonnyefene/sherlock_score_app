class RefreshAllScoresWorker
  include Sidekiq::Worker

  def perform
    Product.active.each do |product|
      RefreshWorker.perform_async(product.scores.ids)
    end
  end
end
