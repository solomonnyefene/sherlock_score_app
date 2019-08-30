class RefreshAllScoresWorker
  include Sidekiq::Worker

  def perform
    Product.active.each do |product|
      product.scores.each do |score|
        RefreshWorker.perform_async(score.id)
      end
    end
  end
end
