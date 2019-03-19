module Alerts
  module SenderFactory
    SENDERS = {
      slack: SlackSender
    }.freeze

    def self.create(alert)
      SENDERS[alert.channel.to_sym].new(alert)
    rescue NoMethodError
      raise "no sender for channel=#{alert.channel.inspect}"
    end
  end
end
