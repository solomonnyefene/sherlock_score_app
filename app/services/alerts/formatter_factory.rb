module Alerts
  module FormatterFactory
    FORMATTERS = {
      slack: {
        realtime: SlackRealtimeFormatter,
        daily: SlackDailyFormatter
      }.freeze
    }.freeze

    def self.create(alert)
      FORMATTERS[alert.channel.to_sym][alert.frequency.to_sym].new
    rescue NoMethodError
      raise "no formatter for channel=#{alert.channel.inspect} and frequency=#{alert.frequency.inspect}"
    end
  end
end
