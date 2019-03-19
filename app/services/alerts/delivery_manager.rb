module Alerts
  class DeliveryManager
    def initialize(alert, connection, formatter, now: nil)
      @alert = alert
      @connection = connection
      @formatter = formatter

      @now = now || Time.now
    end

    def deliver
      return unless should_deliver?

      subjects = enrich_alert_subjects(alert_subjects)

      messages = formatter.format_messages(subjects)

      deliver_messages(messages)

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

    def deliver_messages(messages)
      slack_api = Providers::Slack.new(alert.connection_authorization.credentials)

      messages.each do |message|
        # TODO: send using the Slack API
        raise NotImplementedError

        # TODO: avoid sending more than N messages at a time. Maybe send a sentinel message on the Nth and then bail?

        # TODO: don't suppress exceptions; we want to retry if sending fails. It's more important to ensure all
        #       alerts are sent rather than preventing double sends
      end
    end
  end
end
