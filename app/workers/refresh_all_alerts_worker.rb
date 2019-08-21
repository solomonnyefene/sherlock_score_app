class RefreshAllAlertsWorker
  include Sidekiq::Worker
  include Sidekiq::Benchmark::Worker

  def perform
    Alert.live.find_in_batches.each do |batch|
      batch.each do |alert|
        RefreshAlertWorker.perform_async(alert.id)
      end
    end
  end
end
