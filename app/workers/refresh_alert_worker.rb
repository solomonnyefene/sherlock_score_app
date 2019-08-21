class RefreshAlertWorker
  include Sidekiq::Worker
  include Sidekiq::Benchmark::Worker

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

      manager = Alerts::DeliveryManager.new(alert, connection, frequency, formatter, sender)

      messages_delivered = manager.deliver

      if messages_delivered.positive?
        alert.update(delivered_at: now)

        # Segments refresh less often than alerts. This is to avoid a situation where a customer
        # gets an alert saying a user/account has entered a segment, only to login and not see them
        # in the segment
        RefreshSegmentWorker.perform_async(alert.segment_id) if alert.type == 'segment'
      end
    end
  end
end
