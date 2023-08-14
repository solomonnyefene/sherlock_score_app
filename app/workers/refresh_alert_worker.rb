class RefreshAlertWorker
  include Sidekiq::Worker
  include Sidekiq::Throttled::Worker

  sidekiq_options queue: "interactive",  lock: :until_and_while_executing, on_conflict: :reject,  lock_ttl: 2.hours

  sidekiq_throttle({
    concurrency: {
      limit: 1, key_suffix: ->(id) { id },
    },
  })

  def perform(id)
    self.alert = Alert.find(id)

    # return unless alert_live?

    raise "unsupported channel: #{alert.channel.inspect}" unless ["slack", "intercom"].include?(alert.channel)

    alert.product.query_connection do |connection|
      now = Time.now

      connection.transaction do
        Refreshers::Alert.new(alert, connection, now).refresh
      end

      frequency = case alert.frequency
                  when "realtime"
                    Alerts::RealtimeFrequency.new(alert, connection, now)
                  when "daily"
                    Alerts::DailyFrequency.new(alert, connection, now)
        else
                    raise "unsupported frequency: #{alert.frequency.inspect}"
      end

      break unless frequency.deliver?

      worker = worker_class[target_name]

      # If the target is Outreach in draft mode then replace the worker with the correct one.
      if target.outreach_draft?
        worker = worker_class[:email_draft]
      end

      # Should probably move connections service queueing to this layer since formatting is done
      # in that service.
      manager ||= Alerts::DeliveryManager.new(
        refreshed_at: now.to_i,
        alert: alert,
        connection: connection,
        formatter: formatter_class[target_name],
        ids: frequency.subjects,
        worker: worker,
      )

      messages_delivered = manager.deliver

      if messages_delivered.positive?
        # Segments refresh less often than alerts. This is to avoid a situation where a customer
        # gets an alert saying a user/account has entered a segment, only to login and not see them
        # in the segment
        RefreshSegmentWorker.perform_async(alert.segment_id) if alert.segment_alert?
      end
    end
  end

  private

    attr_accessor :alert

    def alert_live?
      alert.live && alert&.account&.subscription&.in_good_standing?
    end

    def formatter_class
      {
        email: Alerts::EmailFormatter,
        hubspot: Alerts::HubspotTaskFormatter,
        slack: Alerts::SlackFormatter,
        webhook: Alerts::WebhookFormatter,
        intercom: Alerts::IntercomFormatter,
        segment: Alerts::SegmentFormatter,
      }
    end

    def target
      alert.target
    end

    def target_name
      target.name.to_sym
    end

    def worker_class
      {
        email: Targets::EmailSendWorker,
        email_draft: Targets::EmailDraftWorker,
        hubspot: Targets::HubspotWorker,
        slack: Targets::SlackWorker,
        webhook: Targets::WebhookWorker,
        intercom: Targets::IntercomWorker,
        segment: Targets::SegmentWorker
      }
    end
end
