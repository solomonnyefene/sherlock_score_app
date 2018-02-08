module ReportingDB
  # Methods in the EventsQueries module pertain to querying information about
  # events, and so the methods here are grouped by domain primarily for
  # organizational purposes rather than with an eye toward re-use or toward
  # defining some interface.  They also rely on the methods defined in
  # ReportingDB::Connection: #query/2, #execute/2, #escape/1, #transaction/1
  module EventsQueries
    ALL = 'IN (SELECT event_id FROM events)'.freeze
    WEIGHTED = 'IN (SELECT event_id FROM event_weights)'.freeze
    UNWEIGHTED = 'NOT IN (SELECT event_id FROM event_weights)'.freeze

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
      pull_events(lookback: lookback, events: ALL, **options)
    end

    def weighted_events(lookback: 7, **options)
      pull_events(lookback: lookback, events: WEIGHTED, **options)
    end

    def unweighted_events(lookback: 7, **options)
      pull_events(lookback: lookback, events: UNWEIGHTED, **options)
    end

    def find_event(id, lookback: 7)
      pull_events(lookback: lookback, events: "= #{escape(id)}").first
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
      ].squish).first.try(:[], 'ends_at')
    end

    private

    def pull_events(lookback: 7, events:, by: 'active_users', order: 'DESC', limit: 50, offset: 0)
      query(%[
        SELECT
          event_id AS id,
          name,
          COUNT(DISTINCT user_id) AS active_users,
          CAST(SUM(count) as UNSIGNED) AS total_events,
          (SUM(count) / COUNT(DISTINCT user_id)) as avg_times_per_user,
          AVG(score) as avg_score
        FROM user_event_counts
          JOIN events ON id = event_id
          LEFT JOIN current_user_scores_#{lookback}d USING (user_id)
        WHERE event_id #{events}
          AND days_ago < ?
        GROUP BY event_id
        ORDER BY `#{escape(by)}` #{order}
        LIMIT ?
        OFFSET ?
      ].squish, lookback, limit, offset).to_a
    end
  end
end
