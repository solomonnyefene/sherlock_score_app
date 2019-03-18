class RefreshAlertWorker
  include Sidekiq::Worker

  sidekiq_options queue: 'alert', lock: :until_executed

  def perform(id)
    alert = Alert.find_by(id: id)
    return unless alert&.account&.subscription&.in_good_standing?

    alert.transaction do
      alert.product.query_connection do |connection|
        connection.transaction do
          Refreshers::Alert.new(alert, connection).refresh

          Alerts::DeliveryManager.new(alert, connection).deliver
        end
      end
    end
  end
end
