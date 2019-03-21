class RefreshAlertWorker
  include Sidekiq::Worker

  sidekiq_options queue: 'alert', lock: :until_executed

  def perform(id)
    alert = Alert.find_by(id: id)
    return unless alert.live && alert&.account&.subscription&.in_good_standing?

    raise "unsupported channel: #{alert.channel.inspect}" unless alert.channel == 'slack'

    alert.product.query_connection do |connection|
      now = Time.now

      connection.transaction do
        Refreshers::Alert.new(alert, connection, now).refresh
      end

      formatter = Alerts::SlackFormatter.new(alert, ENV['APP_ROOT'])

      slack_api = Providers::Slack.new(alert.connection_authorization.credentials)
      sender = Alerts::SlackSender.new(slack_api, alert.slack_channel_id)

      frequency = case alert.frequency
                  when 'realtime'
                    Alerts::RealtimeFrequency.new(alert, connection, now)
                  when 'daily'
                    Alerts::DailyFrequency.new(alert, connection, now)
                  else
                    raise "unsupported frequency: #{alert.frequency.inspect}"
                  end

      Alerts::DeliveryManager.new(alert, connection, frequency, formatter, sender).deliver

      @alert.update(delivered_at: @now)
    end
  end
end
