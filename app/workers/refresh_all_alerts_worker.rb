class RefreshAllAlertsWorker
  include Sidekiq::Worker

  def perform
    active_product_ids = Product.active.pluck(:id)
    Alert.live.find_in_batches.each do |batch|
      batch.each do |alert|
        next if !active_product_ids.include?(alert.product_id)
        RefreshAlertWorker.perform_async(alert.id)
      end
    end
  end
end
