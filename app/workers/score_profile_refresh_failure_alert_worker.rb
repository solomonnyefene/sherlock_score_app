class ScoreProfileRefreshFailureAlertWorker
  include Sidekiq::Worker

  def perform
    Product.active.all.each do |product|
      product.scores.where("last_refreshed_at < ?", (Time.now - 10.hours)).each do |score|
        score.notify_of_delay
      end
    end
  end
end
