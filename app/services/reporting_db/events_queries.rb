module ReportingDB
  # Methods in the EventsQueries module pertain to querying information about
  # events, and so the methods here are grouped by domain primarily for
  # organizational purposes rather than with an eye toward re-use or toward
  # defining some interface.  They also rely on the methods defined in
  # ReportingDB::Connection: #query/2, #execute/2, #escape/1, #transaction/1
  module EventsQueries
    WEIGHTED = 'event_id IN (SELECT event_id FROM event_weights WHERE profile_id = ?)'.freeze
    UNWEIGHTED = 'event_id NOT IN (SELECT event_id FROM event_weights WHERE profile_id = ?)'.freeze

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

    def all_events(**options)
      pull_events(events: nil, **options)
    end

    def weighted_events(**options)
      pull_events(events: WEIGHTED, **options)
    end

    def unweighted_events(**options)
      pull_events(events: UNWEIGHTED, **options)
    end

    def find_event(id, **options)
      pull_events(events: "event_id = #{escape(id)} AND profile_id = ?", **options).first
    end

    def occurrences_over_time_for_event(event_id:, profile_id:)
      query(%[
        SELECT
          CAST(SUM(count) AS UNSIGNED) AS count,
          FLOOR(days_ago / 7) AS weeks_ago
        FROM profile_users
        INNER JOIN user_event_counts USING (user_id)
        WHERE profile_id = ?
          AND event_id = ?
          AND profile_users.user_id NOT IN (SELECT user_id FROM user_blacklist)
        GROUP BY weeks_ago
        ORDER BY weeks_ago DESC;
      ].squish, profile_id, event_id).to_a
    end

    def people_over_time_for_event(event_id:, profile_id:)
      query(%[
        SELECT
          CAST(COUNT(DISTINCT(user_id)) AS UNSIGNED) AS count,
          FLOOR(days_ago / 7) AS weeks_ago
        FROM profile_users
        INNER JOIN user_event_counts USING (user_id)
        WHERE profile_id = ?
          AND event_id = ?
          AND profile_users.user_id NOT IN (SELECT user_id FROM user_blacklist)
        GROUP BY weeks_ago
        ORDER BY weeks_ago DESC
      ].squish, profile_id, event_id).to_a
    end

    def updated_at
      query(%[
        SELECT ends_at
        FROM last_export
        ORDER BY ends_at DESC
        LIMIT 1
      ].squish).to_a.first.try(:[], 'ends_at')
    end

    def select_all_events
      query('SELECT id, name FROM events;').to_a
    end

    private

    def pull_events(profile_id:, score_lookback:, event_lookback:, events:, by: 'active_users', order: 'DESC', limit: 50, offset: 0)
      table = event_lookback == 0 ? "user_event_counts_all_time" : "event_user_totals_#{event_lookback}d"
      col = event_lookback === 0 ? "count" : "total"

      args = [profile_id, limit, offset]
      if events.present?
        args.unshift(profile_id)
      else
        events = '1=1'
      end
      args.unshift(score_lookback, profile_id, score_lookback, profile_id)

      query(%[
        SELECT
          id, name, active_users, total_events, avg_times_per_user, avg_score
        FROM (
          SELECT
            event_id AS id,
            COUNT(*) AS active_users,
            CAST(SUM(#{col}) AS UNSIGNED) AS total_events,
            SUM(#{col}) / COUNT(*) as avg_times_per_user,
            AVG(score) AS avg_score
          FROM profile_users
          INNER JOIN #{table} eut USING (user_id)
          LEFT JOIN (
            SELECT
              user_id,
              1 - EXP(SUM(score)
                      * (SELECT -lambda FROM score_parameters
                         WHERE duration = ?
                         AND profile_id = ?))
                AS score
            FROM user_event_profile_scores
            WHERE days_ago < ? AND profile_id = ?
            GROUP BY user_id
            HAVING SUM(score) > 0
          ) scores ON scores.user_id = profile_users.user_id
          WHERE #{events}
            AND profile_users.profile_id = ?
            AND eut.user_id NOT IN (SELECT user_id FROM user_blacklist)
          GROUP BY event_id
        ) t
        INNER JOIN events USING (id)
        ORDER BY `#{escape(by)}` #{order}
        LIMIT ?
        OFFSET ?;
      ].squish, *args).to_a
    end
  end
end
