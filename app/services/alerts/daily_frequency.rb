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
      !delivered_today? && !created_today? && @now.hour >= DELIVER_AFTER_HOUR
    end

    def delivered_today?
      @timezone.at(@alert.delivered_at.to_i) >= @now.beginning_of_day
    end

    def created_today?
      @timezone.at(@alert.created_at.to_i) >= @now.beginning_of_day
    end

    def subjects
      # we want to summarize entries since the last daily summary was sent
      start_time = @alert.delivered_at || @now.yesterday.beginning_of_day
      end_time = @now

      results = @connection.query(%(
        SELECT DISTINCT subject_id
        FROM alert_history
        WHERE alert_id = ?
          AND event = 'entry'
          AND start_timestamp >= ?
          AND end_timestamp <= ?
        ORDER BY 1
      ), @alert.id, start_time.to_i, end_time.to_i)

      results.map { |row| row['subject_id'] }
    end
  end
end
