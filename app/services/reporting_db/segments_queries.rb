module ReportingDB
  module SegmentsQueries
    include Snippets

    def segment_history(scope:, profile_id:, segment_id:, start_timestamp:, end_timestamp:, coalesce:, leeway: 0)
      raise ArgumentError, 'scope must be one of :user, :group' unless %i(user group).include?(scope)

      actual_start = start_timestamp - leeway
      actual_end = end_timestamp + leeway

      results = query(%[
        SELECT event, #{scope}_id id
        FROM #{scope}_segment_history
        WHERE profile_id = ?
          AND segment_id = ?
          AND start_timestamp BETWEEN ? AND ?
          AND end_timestamp BETWEEN ? AND ?
        ORDER BY start_timestamp, id
      ], profile_id, segment_id, actual_start, actual_end, actual_start, actual_end)

      if coalesce
        last_event_by_id = {}
        results.each do |row|
          id = row['id']
          event = row['event'].to_sym

          if (last_event = last_event_by_id[id]) && last_event != event
            last_event_by_id.delete(id)
          else
            last_event_by_id[id] = event
          end
        end

        last_event_by_id.map { |k, v| {event: v, id: k} }.sort_by { |row| row[:id] }
      else
        results.map { |row| { event: row['event'].to_sym, id: row['id'] } }
      end
    end
  end
end
