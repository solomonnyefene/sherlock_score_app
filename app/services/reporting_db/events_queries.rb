module ReportingDB
  # Methods in the EventsQueries module pertain to querying information about
  # events, and so the methods here are grouped by domain primarily for
  # organizational purposes rather than with an eye toward re-use or toward
  # defining some interface.  They also rely on the methods defined in
  # ReportingDB::Connection: #query/2, #execute/2, #escape/1, #transaction/1
  module EventsQueries
    WEIGHTED = 'WHERE id IN (SELECT event_id FROM event_weights)'.freeze
    UNWEIGHTED = 'WHERE id NOT IN (SELECT event_id FROM event_weights)'.freeze

    def events_by_type(type, **options)
      case type&.to_sym
      when :scored
        weighted_events(**options)
      when :nonscored
        unweighted_events(**options)
      when :all
        all_events(**options)
      end
    end

    def all_events(lookback: 7, **options)
      pull_events(lookback: lookback, events: nil, **options)
    end

    def weighted_events(lookback: 7, **options)
      pull_events(lookback: lookback, events: WEIGHTED, **options)
    end

    def unweighted_events(lookback: 7, **options)
      pull_events(lookback: lookback, events: UNWEIGHTED, **options)
    end

    def find_event(id, lookback: 7)
      pull_events(lookback: lookback, events: "WHERE id = #{escape(id)}").first
    end

    def occurrences_over_time_for_event(id)
      query(%[
        SELECT
          CAST(SUM(count) AS UNSIGNED) AS count,
          FLOOR(days_ago / 7) AS weeks_ago
        FROM user_event_counts
        WHERE event_id = ?
        GROUP BY weeks_ago
        ORDER BY weeks_ago DESC;
      ].squish, id)
    end

    def people_over_time_for_event(id)
      query(%[
        SELECT
          CAST(COUNT(DISTINCT(user_id)) AS UNSIGNED) AS count,
          FLOOR(days_ago / 7) AS weeks_ago
        FROM user_event_counts
        WHERE event_id = ?
        GROUP BY weeks_ago
        ORDER BY weeks_ago DESC
      ].squish, id)
    end

    def updated_at
      query(%[
        SELECT ends_at
        FROM last_export
        ORDER BY ends_at DESC
        LIMIT 1
      ].squish).to_a.first.try(:[], 'ends_at')
    end

    private

    def pull_events(lookback: 7, events:, by: 'active_users', order: 'DESC', limit: 50, offset: 0)
      results = query(%[
        SELECT
          id, name, active_users, total_events, avg_times_per_user, avg_score
        FROM (
          SELECT id,
            COUNT(user_id) AS active_users,
            CAST(SUM(total) AS UNSIGNED) AS total_events,
            SUM(total) / COUNT(user_id) as avg_times_per_user,
            AVG(score) AS avg_score
          FROM events
            LEFT JOIN event_user_totals_#{lookback}d ON event_id = events.id
            LEFT JOIN current_user_scores_#{lookback}d USING (user_id)
          #{events}
          GROUP BY id
        ) t JOIN events USING (id)
        ORDER BY `#{escape(by)}` #{order}
        LIMIT ?
        OFFSET ?;
      ].squish, limit, offset).to_a

      total = query(%[
        SELECT CAST(sum(counts.t) AS UNSIGNED) as total
        FROM (
                SELECT COUNT(DISTINCT id) as t
                FROM events
                    JOIN event_user_totals_#{lookback}d ON event_id = events.id
                    LEFT JOIN current_user_scores_#{lookback}d USING (user_id)
                #{events}
                GROUP BY id
        ) counts;
      ].squish).to_a.first['total']

      [results, total]
    end
  end
end
