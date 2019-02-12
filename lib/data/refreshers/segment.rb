# The segment refresher is responsible for two things:
# - calculating which subjects (users/groups) are currently in a segment
# - comparing the current list to the previous run, to work out which subjects
#   entered/exited the segment in that time
#
# The `segment_current_{users,groups}` tables keep track of current segment
# memberships, while the `{user,group}_segment_history` tables track changes
# over time.
#
# It's not currently possible to know exactly when a subject entered or exited a segment. Rather,
# bounding timestamps are provided that represent the window over which the subject moved. To
# improve accuracy (shrink bounding timestamps), segments should be refreshed more often.
#
# Another issue to be aware of with the current strategy is that subjects that enter then
# exit (or exit then enter) between refreshes will not show up in history since they'd be
# present in the current and previous lists, i.e. the history has been coalesced. Again,
# accuracy can be improved by refreshing more often.
#
module Refreshers
  class Segment
    MAX_HISTORY = 7.days

    def self.refresh(segment)
      return unless segment

      refresh_all([segment])
    end

    def self.refresh_all(segments)
      return if segments.empty?

      product = segments.first.product

      Query::Connection.open(product.reporting_database) do |connection|
        connection.transaction do
          segments.each do |segment|
            raise ArgumentError, 'product mismatch' unless product.id == segment.product_id

            new(segment, connection).refresh
          end
        end
      end
    end

    def initialize(segment, connection)
      @segment = segment
      @connection = connection
      @filter_tree = segment.filter_tree
      @subject = segment.scope == 'account' ? 'group' : 'user'

      @segment_id = @segment.id
      @profile_id = @segment.score_id
    end

    def refresh
      @segment.transaction do
        raise RuntimeError, "Segment is invalid: #{@segment.errors.full_messages.join(', ')}" unless @segment.valid?

        last_refresh = @segment.refreshed_at || @segment.created_at

        delete_previous_subjects
        archive_current_subjects
        delete_current_subjects
        refresh_current_subjects

        this_refresh = Time.now

        @segment.update(refreshed_at: this_refresh)

        truncate_history(this_refresh - MAX_HISTORY)
        calculate_diffs(last_refresh, this_refresh)
      end
    end

    private

    def delete_previous_subjects
      @connection.query(%[
        DELETE FROM segment_previous_#{@subject}s
        WHERE profile_id = ?
        AND segment_id = ?
      ], @segment.score_id, @segment.id)
    end

    def archive_current_subjects
      @connection.query(%[
        INSERT INTO segment_previous_#{@subject}s
        (segment_id, #{@subject}_id, profile_id)
          SELECT segment_id, #{@subject}_id, profile_id
          FROM segment_current_#{@subject}s
          WHERE profile_id = ?
          AND segment_id = ?
      ], @profile_id, @segment_id)
    end

    def delete_current_subjects
      @connection.query(%[
        DELETE FROM segment_current_#{@subject}s
        WHERE profile_id = ?
        AND segment_id = ?
      ], @profile_id, @segment_id)
    end

    def refresh_current_subjects
      @connection.query(%[
        INSERT IGNORE INTO segment_current_#{@subject}s
        (segment_id, #{@subject}_id, profile_id)
          SELECT ?, #{@subject}_id, ?
          FROM (#{@filter_tree.sql}) subjects
      ], @segment_id, @profile_id, *@filter_tree.args)
    end

    def truncate_history(cutoff_point)
      %w(user group).each do |scope|
        @connection.query(%[
          DELETE FROM #{scope}_segment_history
          WHERE profile_id = ?
            AND segment_id = ?
            AND start_timestamp < ?
            AND end_timestamp < ?
        ], @profile_id, @segment_id, cutoff_point.to_i, cutoff_point.to_i)
      end
    end

    def calculate_diffs(last_refresh, this_refresh)
      @connection.query(%[
        INSERT IGNORE INTO #{@subject}_segment_history
          (profile_id, segment_id, start_timestamp, end_timestamp, event, #{@subject}_id)
        SELECT profile_id, segment_id, ?, ?, event, #{@subject}_id
        FROM (
          (
            SELECT profile_id, segment_id, "entry" event, #{@subject}_id
            FROM segment_current_#{@subject}s c
            LEFT JOIN segment_previous_#{@subject}s p USING (profile_id, segment_id, #{@subject}_id)
            WHERE profile_id = ?
              AND segment_id = ?
              AND p.#{@subject}_id IS NULL
          ) UNION ALL (
            SELECT profile_id, segment_id, "exit" event, #{@subject}_id
            FROM segment_previous_#{@subject}s p
            LEFT JOIN segment_current_#{@subject}s c USING (profile_id, segment_id, #{@subject}_id)
            WHERE profile_id = ?
              AND segment_id = ?
              AND c.#{@subject}_id IS NULL
          )
        ) events
      ], last_refresh.to_i, this_refresh.to_i, @profile_id, @segment_id, @profile_id, @segment_id)
    end
  end
end
