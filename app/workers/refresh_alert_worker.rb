class RefreshAlertWorker
  include Sidekiq::Worker

  sidekiq_options queue: 'alert', lock: :until_executed

  def perform(id)
    alert = Alert.find_by(id: id)
    return unless alert.live && alert&.account&.subscription&.in_good_standing?

    alert.product.query_connection do |connection|
      now = Time.now

      connection.transaction do
        Refreshers::Alert.new(alert, connection, now: now).refresh
      end

      formatter = Alerts::FormatterFactory.create(alert)
      sender = Alerts::SenderFactory.create(alert)

      Alerts::DeliveryManager.new(alert, connection, formatter, sender, now: now).deliver
    end
  end
end
