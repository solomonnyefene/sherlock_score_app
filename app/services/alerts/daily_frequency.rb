module Alerts
  class DailyFrequency
    DELIVER_AFTER_HOUR = 8 # am

    def initialize(alert, connection, now)
      @alert = alert
      @connection = connection

      @timezone = ActiveSupport::TimeZone.new(@alert.product.timezone)
      @now = @timezone.at(now.to_i)
    end

    def deliver?
      (never_delivered? || !delivered_today?) && @now.hour >= DELIVER_AFTER_HOUR
    end

    def never_delivered?
      @alert.delivered_at.nil?
    end

    def delivered_today?
      @timezone.at(@alert.delivered_at.to_i) >= @now.beginning_of_day
    end

    def subjects
      # TODO: select entries from the previous full day? or previous rolling 24 hours?
      raise NotImplementedError
    end
  end
end
