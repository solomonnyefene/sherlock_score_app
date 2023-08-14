# This refresher is responsible for figuring out which users/groups trigger
# an alert, and when.
#
# There are a variety of triggers available to our customers. Some of these
# triggers are event-based, e.g. alert when a user does event X. Some, on
# the other hand, require state with infinite lookback, e.g. alert when
# a user does event X exactly 5 times ever.
#
# We have a realtime pipeline available that could help with some of the
# triggers, but triggers that require arbitrary state are more difficult
# to alert on in realtime.
#
# We use a really simple strategy here which is to create a filter for
# each of the alert triggers, and then periodically matching  users/groups
# using that filter. We store the list of users/groups (the "subjects") on
# each run, and compare the current list with the previous  list to
# determine who entered or exited in the time between membership tests.
# This diff-ing strategy gives good (although approximate) results.
#
# The upside is that it's simple to reason about, and easy to add new
# triggers in future (just build the necessary filter(s)). Alerts are also
# similar to segments in this implementation; you can think of them as
# implicit segments (since both alerts and segments are built on top of a
# filter). The downside is that if a user triggers an alert and then
# does something to reverse that trigger in the time between diffs, this
# implementation won't pick them up. Luckily we have an easy trade-off;
# as long as the filter queries are quick, we can diff more often.
# Currently we diff every 15 minutes – this appears to give good results
# without being too resource heavy.
#
# The current and previous alert subjects are tracked in `alert_current_subjects`
# and `alert_previous_subjects`, respectively. The diff-ing routine
# stores entries and exits in the `alert_history` table, which is then
# consumed by classes in the alerts service.
#
module Refreshers
  class Alert
    MAX_HISTORY = 7.days

    def initialize(alert, connection, now)
      @alert = alert
      @connection = connection
      @now = now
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

      @alert.touch(:refreshed_at)
    end

    private

      def delete_previous_subjects
        @connection.query("DELETE FROM alert_previous_subjects WHERE alert_id = ?", @alert.id)
      end

      def refresh_current_subjects
        @connection.query("DELETE FROM alert_current_subjects WHERE alert_id = ?", @alert.id)

        @connection.query(%[
        INSERT IGNORE INTO alert_current_subjects (alert_id, subject_id) #{subjects_sql}
      ], *subjects_args)
      end

      def subjects_sql
        raise RuntimeError if @alert.filters.empty?
        semijoins = @alert.filters.map { |filter_tree| "id IN (#{filter_tree.sql})" }
        %(
        SELECT ?, id subject_id
        FROM `#{@alert.scope == 'user' ? 'user' : 'group'}s`
        WHERE #{semijoins.join(' AND ')}
      )
      end

      def subjects_args
        [@alert.id] + @alert.filters.flat_map(&:args)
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
        @connection.query("DELETE FROM alert_history WHERE alert_id = ?", @alert.id)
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
