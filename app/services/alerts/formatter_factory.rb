module Alerts
  module FormatterFactory
    FORMATTERS = {
      slack: {
        realtime: SlackRealtimeFormatter,
        daily: SlackDailySummaryFormatter
      }.freeze
    }.freeze

    def self.create(channel, frequency)
      FORMATTERS[channel.to_sym][frequency.to_sym].new
    rescue NoMethodError
      raise "no formatter for channel=#{channel.inspect} and frequency=#{frequency.inspect}"
    end
  end
end
