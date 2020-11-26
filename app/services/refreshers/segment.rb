# The segment refresher is responsible for calculating which subjects
# (users/groups) are currently in a segment.
#
# Each segment has a an associated filter for matching users/groups. This refresher
# finds users/groups that match the filter and inserts them into the
# `segment_current_{users,groups}` tables.
#
module Refreshers
  class Segment
    def initialize(segment, connection)
      @segment = segment
      @connection = connection
      @filter_tree = segment.filter_tree
      @subject = segment.scope == 'account' ? 'group' : 'user'

      @segment_id = @segment.id
      @profile_id = @segment.score_id
    end

    def refresh
      raise RuntimeError, "Segment is invalid: #{@segment.errors.full_messages.join(', ')}" unless @segment.valid?

      start = Time.now
      delete_current_subjects
      refresh_current_subjects

      res = @segment.update(refreshed_at: Time.now)
      endt = Time.now

      log("segment refreshed id=#{@segment.id} time_ms=#{(endt-start) * 1000}")

      return res
    end

    private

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

    def log(message, level = :info)
      Rails.logger.send(level, "#{self.class}: #{message}")
    end
  end
end
