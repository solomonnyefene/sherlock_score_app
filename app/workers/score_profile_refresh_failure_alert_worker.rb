class ScoreProfileRefreshFailureAlertWorker
  include Sidekiq::Worker
  def perform
    no_delays = true
    Product.active.all.each do |product|
      delayed_scores = product.scores.where("last_refreshed_at < ?", (Time.now - 10.hours))
      delayed_scores.each do |score|
        no_delays = false
        score.notify_of_delay
      end
      # product.connections.active.each do |conn|
      #   conn.calculate_failure_deviation
      # end
    end
    Score.notify_no_delays if no_delays
  end
end
