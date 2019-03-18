# The alerts delivery manager is responsible for formatting and sending alerts.
#
# For now there is only one possible alerts destination: Slack.
#
module Alerts
  class DeliveryManager
    def initialize(alert, connection, now: nil)
      @alert = alert
      @connection = connection

      @now = now || Time.now
    end

    def deliver
      return unless should_deliver?

      subjects = enriched_alert_subjects

      messages = build_messages(subjects)

      deliver_messages(messages)

      @alert.update(delivered_at: @now)

      messages.length
    end

    private

    def should_deliver?
      case alert.frequency
      when 'realtime'
        true
      when 'daily'
        # TODO: deliver iff delivered_at was nil/yesterday, and it's the right time in the customer's TZ
        raise NotImplementedError
      end
    end

    def alert_subjects
      # TODO: select entries from the history table, between: [alert.delivered_at || alert.refreshed_at, @now]
      raise NotImplementedError
    end

    def enriched_alert_subjects
      # TODO: run a query to select traits/calculations that'll be in the message
      raise NotImplementedError
    end

    def build_messages(subjects)
      case alert.frequency
      when 'realtime'
        build_realtime_messages(subjects)
      when 'daily'
        [build_daily_summary_message(subjects)]
      end
    end

    def build_realtime_messages(subjects)
      subjects.map do |subject|
        raise NotImplementedError
      end
    end

    def build_daily_summary_message(subjects)
      raise NotImplementedError
    end

    def deliver_messages(messages)
      slack_api = Providers::Slack.new(alert.connection_authorization.credentials)

      messages.each do |message|
        # TODO: send using the Slack API
        raise NotImplementedError

        # TODO: avoid sending more than N messages at a time. Maybe send a sentinel message on the Nth and then bail?

        # TODO: decide on a failure mode
        # - to prevent double sends, retry iff an error occurred when sending the first message
        # - to guarantee that all alerts are sent (but risk double sends), always retry on error
      end
    end
  end
end
