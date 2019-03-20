module Alerts
  module SenderFactory
    def self.create(alert)
      if alert.channel == 'slack'
        api = Providers::Slack.new(alert.connection_authorization.credentials)
        channel = alert.slack_channel_id
        SlackSender.new(api, channel)
      else
        raise "no sender for channel=#{alert.channel.inspect}"
      end
    end
  end
end
