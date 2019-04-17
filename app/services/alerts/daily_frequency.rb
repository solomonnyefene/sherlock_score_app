module Alerts
  class DailyFrequency < RealtimeFrequency
    DELIVER_AFTER_HOUR = 9 # am

    # this is to handle the fact that we only have _ranges_ over which we know a subject
    # entered or exited, where the range size is ~equal to the alerts refresh interval. Alerts
    # aren't refreshed exactly on the hour at midnight so add some leeway to the end of the
    # daily range to account for this
    LEEWAY = 5.minutes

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
        @now.yesterday.beginning_of_day,
        @now.beginning_of_day + LEEWAY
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
