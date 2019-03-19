module Alerts
  class SlackSender
    def initialize(alert)
      @api = Providers::Slack.new(alert.connection_authorization.credentials)
    end

    def send_messages(messages)
      raise NotImplementedError

      # TODO: avoid sending more than N messages at a time. Maybe send a sentinel message on the Nth and then bail?

      # TODO: don't suppress exceptions; we want to retry if sending fails. It's more important to ensure all
      # alerts are sent rather than preventing double sends
    end
  end
end
