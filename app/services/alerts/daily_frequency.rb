module Alerts
  class DailyFrequency < RealtimeFrequency
    DELIVER_AFTER_HOUR = 9 # am

    def initialize(alert, connection, now)
      super

      @timezone = ActiveSupport::TimeZone.new(@alert.product.timezone)
      @now = in_timezone(@now)
    end

    def deliver?
      @now.hour >= DELIVER_AFTER_HOUR && !delivered_today? && !created_today?
    end

    protected

    def bounding_timestamps
      [
        @alert.delivered_at || @now.yesterday.beginning_of_day,
        @now
      ]
    end

    private

    def delivered_today?
      in_timezone(@alert.delivered_at) >= @now.beginning_of_day
    end

    def created_today?
      in_timezone(@alert.created_at) >= @now.beginning_of_day
    end

    def in_timezone(datetime)
      @timezone.at(datetime.to_i)
    end
  end
end
