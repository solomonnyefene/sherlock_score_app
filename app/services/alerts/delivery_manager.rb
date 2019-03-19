module Alerts
  class DeliveryManager
    def initialize(alert, connection, formatter, sender, now: nil)
      @alert = alert
      @connection = connection
      @formatter = formatter
      @sender = sender

      @now = now || Time.now
    end

    def deliver
      return unless should_deliver?

      subjects = enrich_alert_subjects(alert_subjects)

      messages = @formatter.format_messages(subjects)

      @sender.send_messages(messages)

      @alert.update(delivered_at: @now)

      # return the # of messages that were delivered
      messages.length
    end

    private

    def should_deliver?
      case alert.frequency
      when 'realtime'
        true
      when 'daily'
        # TODO: deliver iff delivered_at was nil/yesterday AND it's past 8am (in the customer's TZ)
        raise NotImplementedError
      else
        raise "unsupported alert frequency: #{alert.frequency.inspect}"
      end
    end

    def alert_subjects
      # TODO: select entries from the history table, between: [alert.delivered_at || alert.refreshed_at, @now]
      raise NotImplementedError
    end

    def enrich_alert_subjects(subjects)
      return [] if subjects.empty?

      # TODO: run a query to select traits/calculations that'll be in the message
      raise NotImplementedError
    end
  end
end
