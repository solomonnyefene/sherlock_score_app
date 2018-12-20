module ReportingDB
  # Methods in the EventsQueries module pertain to querying information about
  # events, and so the methods here are grouped by domain primarily for
  # organizational purposes rather than with an eye toward re-use or toward
  # defining some interface.  They also rely on the methods defined in
  # ReportingDB::Connection: #query/2, #execute/2, #escape/1, #transaction/1
  module EventsQueries
    include Snippets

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
      pull_events(events: :weighted, **options)
    end

    def unweighted_events(**options)
      pull_events(events: :unweighted, **options)
    end

    def find_event(id, **options)
      pull_events(events: id, **options).first
    end

    def occurrences_over_time_for_event(event_id:, profile_id:)
      query(%[
        SELECT
          CAST(SUM(count) AS UNSIGNED) AS count,
          FLOOR((#{today} - days_since_epoch - 1) / 7) AS weeks_ago
        FROM profile_users
        INNER JOIN user_event_counts_by_day USING (user_id)
        WHERE profile_id = ?
          AND event_id = ?
          AND days_since_epoch < #{today}
          AND profile_users.user_id NOT IN (#{BLACKLISTED_USERS})
          AND profile_users.user_id NOT IN (#{BLACKLISTED_GROUP_USERS})
        GROUP BY weeks_ago
        ORDER BY weeks_ago DESC;
      ].squish, profile_id, event_id).to_a
    end

    def people_over_time_for_event(event_id:, profile_id:)
      query(%[
        SELECT
          CAST(COUNT(DISTINCT(user_id)) AS UNSIGNED) AS count,
          FLOOR((#{today} - days_since_epoch - 1) / 7) AS weeks_ago
        FROM profile_users
        INNER JOIN user_event_counts_by_day USING (user_id)
        WHERE profile_id = ?
          AND event_id = ?
          AND days_since_epoch < #{today}
          AND profile_users.user_id NOT IN (#{BLACKLISTED_USERS})
          AND profile_users.user_id NOT IN (#{BLACKLISTED_GROUP_USERS})
        GROUP BY weeks_ago
        ORDER BY weeks_ago DESC
      ].squish, profile_id, event_id).to_a
    end

    def updated_at
      Time.now
    end

    def has_data?
      query(%[
        SELECT count
        FROM user_event_counts_all_time
        WHERE count > 0
        LIMIT 1
      ].squish).to_a.any?
    end

    def select_all_events
      query('SELECT id, name FROM events;').to_a
    end

    def events_search(query, lookback, limit: 5, offset: 0)
      query(%[
        SELECT
          id,
          MIN(name) AS name,
          by_day.total_events AS total_events,
          by_day.users AS users
        FROM events
        LEFT JOIN user_event_counts_all_time all_time
          ON all_time.event_id = id
        LEFT JOIN (	
          SELECT	
            event_id,	
            COUNT(DISTINCT user_id) AS users,
            SUM(count) as total_events
          FROM user_event_counts_by_day	
          WHERE days_since_epoch >= #{today} - ?
          AND days_since_epoch < #{today}
          GROUP BY event_id	
        ) by_day ON by_day.event_id = id
        WHERE LOWER(name) LIKE LOWER(CONCAT('%', ?, '%'))
        GROUP BY id
        ORDER BY users DESC
        LIMIT ?
        OFFSET ?
      ].squish, lookback, query, limit, offset)
    end

    private

    def pull_events(profile_id:, score_lookback:, event_lookback:, events:, by: 'active_users', order: 'DESC', limit: 50, offset: 0, group_id: nil, group_segment: nil, user_segment: nil, count: false, active_users: false)
      event_lookback = event_lookback.to_i

      table = if event_lookback == -1
                'user_event_counts_all_time'
              elsif event_lookback == 0
                %[
                  (
                    SELECT user_id, event_id, SUM(count) AS count
                    FROM user_event_counts_by_day
                    WHERE days_since_epoch = #{today}
                    GROUP BY event_id, user_id
                  )
                ].squish
              else
                %[
                  (
                    SELECT user_id, event_id, SUM(count) AS count
                    FROM user_event_counts_by_day
                    WHERE days_since_epoch >= #{today} - #{escape(event_lookback)}
                      AND days_since_epoch < #{today}
                    GROUP BY event_id, user_id
                  )
                ].squish
              end

      args = [score_lookback, profile_id, score_lookback, profile_id, profile_id]

      group = if group_id
                %[
                  users.id IN (
                    SELECT user_id
                    FROM user_groups
                    WHERE group_id = #{escape(group_id)}
                  )
                ].squish
              else
                '1=1'
              end

      segment = if group_segment
                  %[
                    users.id IN (
                      SELECT user_id
                      FROM user_groups
                      WHERE group_id IN (
                        SELECT group_id
                        FROM segment_current_groups
                        WHERE segment_id = #{escape(group_segment)}
                      )
                    )
                  ].squish
                elsif user_segment
                  %[
                    users.id IN (
                      SELECT user_id
                      FROM segment_current_users
                      WHERE segment_id = #{escape(user_segment)}
                    )
                  ].squish
                else
                  '1=1'
                end


      where = if events.is_a?(Integer)
                args.push(events)
                'events.id = ?'
              elsif events == :weighted
                args.push(profile_id)
                'events.id IN (SELECT event_id FROM event_weights WHERE profile_id = ?)'
              elsif events == :unweighted
                args.push(profile_id)
                'events.id NOT IN (SELECT event_id FROM event_weights WHERE profile_id = ?)'
              else
                '1=1'
              end

      sort = count ? '' : %[
        ORDER BY `#{escape(by)}` #{escape(order)}
        LIMIT #{escape(limit)}
        OFFSET #{escape(offset)}
      ].squish

      select = count ? 'COUNT(events.id)' : %[
        events.id,
        name,
        IFNULL(active_users, 0) AS active_users,
        IFNULL(total_events, 0) AS total_events,
        IFNULL(avg_times_per_user, 0) AS avg_times_per_user,
        IFNULL(avg_score, 0) AS avg_score,
        event_weights.weight AS weight,
        IFNULL(event_weights.weight, 0) * IFNULL(total_events, 0) AS total_score,
        IFNULL(active_groups, 0) AS active_groups,
        IFNULL(avg_times_per_group, 0) AS avg_times_per_group
      ].squish

      join = active_users ? 'INNER JOIN' : 'LEFT JOIN'

      query(%[
        SELECT #{select}
        FROM events
        LEFT JOIN (
          SELECT
            event_id AS id,
            COUNT(DISTINCT groups.group_id) AS active_groups,
            COUNT(eut.user_id) AS active_users,
            CAST(SUM(count) AS UNSIGNED) AS total_events,
            SUM(count) / COUNT(eut.user_id) as avg_times_per_user,
            SUM(count) / COUNT(DISTINCT groups.group_id) AS avg_times_per_group,
            AVG(score) AS avg_score
          FROM users
          INNER JOIN #{table} eut ON eut.user_id = users.id
          #{join} (
            SELECT
              user_id,
              1 - EXP(SUM(score)
                      * (SELECT -lambda FROM score_parameters
                         WHERE duration = ?
                         AND profile_id = ?))
                AS score
            FROM user_event_scores_by_day
            WHERE days_since_epoch >= #{today} - ?
              AND days_since_epoch < #{today}
              AND profile_id = ?
            GROUP BY user_id
            HAVING SUM(score) > 0
          ) scores ON scores.user_id = users.id
          LEFT JOIN (
            SELECT user_id, group_id
            FROM user_groups
          ) groups ON groups.user_id = users.id
          WHERE users.id NOT IN (#{BLACKLISTED_USERS})
            AND users.id NOT IN (#{BLACKLISTED_GROUP_USERS})
            AND #{group}
            AND #{segment}
          GROUP BY event_id
        ) event_scores USING (id)
        LEFT JOIN event_weights
        ON events.id = event_weights.event_id
        AND event_weights.profile_id = ?
        WHERE #{where}
        #{sort}
      ].squish, *args).to_a
    end
  end
end
