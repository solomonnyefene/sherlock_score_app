# This class is responsible for finding users/groups that have triggered an
# alert since the last run, and making them available to a delivery manager
# for delivery now (~realtime).
#
# See the alerts refresher for an overview of how the `alerts_history` table
# is maintained.
#
module Alerts
  class RealtimeFrequency
    # LEEWAY = 15.minutes
    def initialize(alert, connection, end_time, start_time = nil)
      @alert = alert
      @connection = connection
      self.end_time = (end_time || Time.zone.now) 
      self.start_time = start_time || alert.delivered_at || 0
      puts "THIS IS START_TIME FOR ALERT #{alert.delivered_at} - #{alert.delivered_at.to_i}"
    end

    def deliver?
      true
    end

    def subjects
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

    def status
      TargetExecution.SCHEDULED
    end

    protected

    attr_accessor :end_time, :start_time
  end
end
