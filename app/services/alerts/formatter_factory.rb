module Alerts
  module FormatterFactory
    def self.create(alert)
      if alert.channel == 'slack'
        SlackFormatter.new(alert)
      else
        raise "no formatter for channel=#{alert.channel.inspect}"
      end
    end
  end
end
