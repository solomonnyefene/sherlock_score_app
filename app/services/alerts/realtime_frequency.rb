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
      alert_history.select { |r| r[:event] == :entry }.map { |r| r[:subject_id] }
    end

    private

    def alert_history
      query.misc.alert_history(
        alert_id: @alert.id,
        start_timestamp: @alert.delivered_at || @alert.refreshed_at,
        end_timestamp: @now,
        coalesce: true,
        leeway: 0
      )
    end

    def query
      ::Query::Factory.new(@connection, timezone: @alert.product.timezone)
    end
  end
end
