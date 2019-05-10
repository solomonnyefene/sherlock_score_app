# This class is responsible for finding users/groups that have triggered an
# alert since the last run, and making them available to a delivery manager
# for delivery now (~realtime).
#
# See the alerts refresher for an overview of how the `alerts_history` table
# is maintained.
#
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
      start_time, end_time = bounding_timestamps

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

    protected

    def bounding_timestamps
      [
        @alert.delivered_at || 0,
        @now
      ]
    end
  end
end
