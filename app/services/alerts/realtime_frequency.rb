module Alerts
  class RealtimeFrequency
    def initialize(alert, connection, now)
      @alert = alert
      @connection = connection
      @now = now
    end

    def deliver?
      true
    end

    def subjects
      start = @alert.delivered_at || @alert.refreshed_at

      raise RuntimeError if start.nil?

      # FIXME: add leeway to the start timestamp?

      results = @connection.query(%(
        SELECT DISTINCT subject_id
        FROM alert_history
        WHERE alert_id = ?
          AND event = 'entry'
          AND start_timestamp >= ?
          AND end_timestamp <= ?
        ORDER BY 1
      ), @alert.id, start.to_i, @now.to_i)

      results.map { |row| row['subject_id'] }
    end
  end
end
