module Alerts
  class DailyFrequency
    def initialize(alert, connection, now)
      @alert = alert
      @connection = connection
      @now = now
    end

    def deliver?
      # TODO: deliver iff delivered_at was nil/yesterday AND it's past 8am (in the customer's TZ)
      raise NotImplementedError
    end

    def subjects
      # TODO: select entries from the previous full day? or previous rolling 24 hours?
      raise NotImplementedError
    end
  end
end
