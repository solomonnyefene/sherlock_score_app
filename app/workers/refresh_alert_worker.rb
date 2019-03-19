class RefreshAlertWorker
  include Sidekiq::Worker

  sidekiq_options queue: 'alert', lock: :until_executed

  def perform(id)
    alert = Alert.find_by(id: id)
    return unless alert&.account&.subscription&.in_good_standing?

    alert.product.query_connection do |connection|
      now = Time.now

      connection.transaction do
        Refreshers::Alert.new(alert, connection, now: now).refresh
      end

      Alerts::DeliveryManager.new(alert, connection, now: now).deliver
    end
  end
end
