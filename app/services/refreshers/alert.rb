module Refreshers
  class Alert
    MAX_HISTORY = 7.days

    def initialize(alert, connection, now: nil)
      @alert = alert
      @connection = connection

      @now = now || Time.now
    end

    def refresh
      delete_previous_subjects
      archive_current_subjects
      delete_current_subjects
      refresh_current_subjects

      if @alert.refreshed_at.nil?
        archive_current_subjects
      else
        truncate_history(@now - MAX_HISTORY)
        calculate_diffs(@alert.refreshed_at, @now)
      end

      @alert.update(refreshed_at: @now)
    end

    private

    def delete_current_subjects
      @connection.query('DELETE FROM alert_current_subjects WHERE alert_id = ?', @alert.id)
    end

    def delete_previous_subjects
      @connection.query('DELETE FROM alert_previous_subjects WHERE alert_id = ?', @alert.id)
    end

    def refresh_current_subjects
      @connection.query(%[
        INSERT IGNORE INTO alert_current_subjects (alert_id, subject_id)
        SELECT ?, subject_id
        FROM (#{subjects_sql}) subjects
      ], @alert.id, *subjects_args)
    end

    def subjects_sql
      raise NotImplementedError
    end

    def subjects_args
      raise NotImplementedError
    end

    def archive_current_subjects
      @connection.query(%[
        INSERT IGNORE INTO alert_previous_subjects (alert_id, subject_id)
        SELECT alert_id, subject_id
        FROM alert_current_subjects
        WHERE alert_id = ?
      ], @alert.id)
    end

    def truncate_history(cutoff_point)
      @connection.query(%[
        DELETE FROM alerts_history
        WHERE alert_id = ?
          AND start_timestamp < ?
          AND end_timestamp < ?
      ], @alert.id, cutoff_point.to_i, cutoff_point.to_i)
    end

    def calculate_diffs(last_refresh, this_refresh)
      @connection.query(%[
        INSERT IGNORE INTO alerts_history (alert_id, start_timestamp, end_timestamp, event, subject_id)
        SELECT alert_id, ?, ?, event, subject_id
        FROM (
          (
            SELECT alert_id, "entry" event, subject_id
            FROM alert_current_subjects c
            LEFT JOIN alert_previous_subjects p USING (alert_id, subject_id)
            WHERE alert_id = ?
              AND p.subject_id IS NULL
          ) UNION ALL (
            SELECT alert_id, "exit" event, subject_id
            FROM alert_previous_subjects p
            LEFT JOIN alert_current_subjects c USING (alert_id, subject_id)
            WHERE alert_id = ?
              AND c.subject_id IS NULL
          )
        ) events
      ], last_refresh.to_i, this_refresh.to_i, @alert.id, @alert.id)
    end
  end
end
