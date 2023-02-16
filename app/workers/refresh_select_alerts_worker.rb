class RefreshSelectAlertsWorker
  include Sidekiq::Worker

  def perform(product_ids)
    Product.active.find(product_ids).each do |product|
      product.alerts.live.each do |alert|
        RefreshAlertWorker.perform_async(alert.id)
      end
    end
  end
end
