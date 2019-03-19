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

      if @alert.refreshed_at.nil?
        refresh_current_subjects
        archive_current_subjects

        truncate_history
      else
        archive_current_subjects
        refresh_current_subjects

        truncate_history_before(@now - MAX_HISTORY)

        calculate_diffs(@alert.refreshed_at, @now)
      end

      @alert.update(refreshed_at: @now)
    end

    private

    def delete_previous_subjects
      @connection.query('DELETE FROM alert_previous_subjects WHERE alert_id = ?', @alert.id)
    end

    def refresh_current_subjects
      @connection.query('DELETE FROM alert_current_subjects WHERE alert_id = ?', @alert.id)

      @connection.query(%[
        INSERT IGNORE INTO alert_current_subjects (alert_id, subject_id) #{subjects_sql}
      ], *subjects_args)
    end

    def subjects_sql
      raise RuntimeError if filter_trees.empty?

      semijoins = filter_trees.map { |filter_tree| "id IN (#{filter_tree.sql})" }

      %(
        SELECT ?, id subject_id
        FROM #{@alert.scope == 'user' ? 'user' : 'group'}s
        WHERE #{semijoins.join(' AND ')}
      )
    end

    def subjects_args
      [@alert.id] + filter_trees.flat_map(&:args)
    end

    def filter_trees
      [
        @alert.segment&.filter_tree,
        @alert.filter_tree
      ].compact
    end

    def archive_current_subjects
      @connection.query(%[
        INSERT IGNORE INTO alert_previous_subjects (alert_id, subject_id)
        SELECT alert_id, subject_id
        FROM alert_current_subjects
        WHERE alert_id = ?
      ], @alert.id)
    end

    def truncate_history
      @connection.query('DELETE FROM alert_history WHERE alert_id = ?', @alert.id)
    end

    def truncate_history_before(before)
      @connection.query(%[
        DELETE FROM alert_history
        WHERE alert_id = ?
          AND start_timestamp < ?
          AND end_timestamp < ?
      ], @alert.id, before.to_i, before.to_i)
    end

    def calculate_diffs(last_refresh, this_refresh)
      @connection.query(%[
        INSERT IGNORE INTO alert_history (alert_id, start_timestamp, end_timestamp, event, subject_id)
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
