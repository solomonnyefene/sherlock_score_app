module ReportingDB
  module EventsQueries
    include Snippets

    def events_by_type(type, **options)
      # FIXME: test me!
      case type&.to_sym
      when :scored
        pull_events(events: :weighted, **options)
      when :nonscored
        pull_events(events: :unweighted, **options)
      when :all
        pull_events(events: nil, **options)
      end
    end

    def find_event(id, profile_id:, lookback:)
      # FIXME: test me!
      table = case lookback.to_i
              when -1
                'user_event_counts_all_time'
              when 0
                %[
                  (
                    SELECT user_id, event_id, SUM(count) AS count
                    FROM user_event_counts_by_day
                    WHERE days_since_epoch = #{today}
                    GROUP BY event_id, user_id
                  )
                ]
              else
                %[
                  (
                    SELECT user_id, event_id, SUM(count) AS count
                    FROM user_event_counts_by_day
                    WHERE days_since_epoch >= #{today} - #{escape(lookback)}
                      AND days_since_epoch < #{today}
                    GROUP BY event_id, user_id
                  )
                ]
              end

      query(%[
        SELECT
          events.id,
          name,
          IFNULL(active_users, 0) AS active_users,
          IFNULL(total_events, 0) AS total_events,
          IFNULL(avg_times_per_user, 0.0) AS avg_times_per_user,
          IFNULL(avg_score, 0.0) AS avg_score,
          weight,
          IFNULL(weight * total_events, 0) AS total_score,
          IFNULL(active_groups, 0) AS active_groups
        FROM events
        LEFT JOIN (
          SELECT
            event_id AS id,
            COUNT(DISTINCT group_id) AS active_groups,
            COUNT(*) AS active_users,
            CAST(SUM(count) AS UNSIGNED) AS total_events,
            SUM(count) / COUNT(*) as avg_times_per_user,
            AVG(score) AS avg_score
          FROM profile_users
          INNER JOIN #{table} eut USING (user_id)
          LEFT JOIN user_calculations USING (user_id, profile_id)
          LEFT JOIN user_groups USING (user_id)
          WHERE profile_id = ?
            AND user_id NOT IN (#{BLACKLISTED_USERS})
            AND group_id NOT IN (#{BLACKLISTED_GROUPS})
          GROUP BY event_id
        ) event_scores USING (id)
        LEFT JOIN event_weights ON event_id = id AND profile_id = ?
        WHERE id = ?
      ], profile_id, profile_id, id).first
    end

    def over_time_for_event(event_id:, profile_id:)
      # FIXME: test me!
      query(%[
        SELECT
          weeks_ago,
          CAST(COUNT(DISTINCT(user_id)) AS UNSIGNED) AS person_count,
          CAST(SUM(count) AS UNSIGNED) AS event_count
        FROM (
          SELECT
            user_id,
            FLOOR((#{today} - days_since_epoch - 1) / 7) AS weeks_ago,
            SUM(count) AS count
            FROM user_event_counts_by_day
            WHERE event_id = ?
              AND days_since_epoch < #{today}
            GROUP BY 1, 2
        ) event_counts
        INNER JOIN profile_users USING (user_id)
        WHERE profile_id = ?
          AND user_id NOT IN (#{BLACKLISTED_USERS})
          AND user_id NOT IN (#{BLACKLISTED_GROUP_USERS})
        GROUP BY weeks_ago
        ORDER BY weeks_ago DESC
      ], event_id, profile_id).to_a
    end

    def events_search(query, profile_id, lookback, limit: 5)
      query(%[
        SELECT
          id,
          name,
          IFNULL(total_events, 0) total_events,
          IFNULL(users, 0) users
        FROM events
        LEFT JOIN (
          SELECT	
            event_id,	
            COUNT(DISTINCT user_id) AS users,
            CAST(SUM(count) AS UNSIGNED) as total_events
          FROM user_event_counts_by_day
          INNER JOIN profile_users USING (user_id)
          WHERE profile_id = ?
            AND days_since_epoch >= #{today} - ?
            AND days_since_epoch < #{today}
            AND user_id NOT IN (#{BLACKLISTED_USERS})
            AND user_id NOT IN (#{BLACKLISTED_GROUP_USERS})
          GROUP BY event_id
        ) by_day ON by_day.event_id = id
        WHERE LOWER(name) LIKE LOWER(CONCAT('%', ?, '%'))
        GROUP BY id
        ORDER BY users DESC, id
        LIMIT ?
      ], profile_id, lookback, query, limit).to_a
    end

    private

    def pull_events(profile_id:, lookback:, events:, by: 'active_users', order: 'DESC', limit: 50, offset: 0, group_id: nil, group_segment: nil, user_segment: nil, count: false, active_users: false)
      lookback = lookback.to_i

      single_event_filter = "AND event_id = #{escape(events)}" if events.is_a?(Integer)

      table = if lookback == -1
                'user_event_counts_all_time'
              elsif lookback == 0
                %[
                  (
                    SELECT user_id, event_id, SUM(count) AS count
                    FROM user_event_counts_by_day
                    WHERE days_since_epoch = #{today}
                    #{single_event_filter}
                    GROUP BY event_id, user_id
                  )
                ]
              else
                %[
                  (
                    SELECT user_id, event_id, SUM(count) AS count
                    FROM user_event_counts_by_day
                    WHERE days_since_epoch >= #{today} - #{escape(lookback)}
                      AND days_since_epoch < #{today}
                    #{single_event_filter}
                    GROUP BY event_id, user_id
                  )
                ]
              end

      args = [profile_id, profile_id]

      group = if group_id
                "group_id = #{escape(group_id)}"
              else
                '1=1'
              end

      segment = if group_segment
                  %[
                    group_id IN (
                      SELECT group_id
                      FROM segment_current_groups
                      WHERE segment_id = #{escape(group_segment)}
                        AND profile_id = #{escape(profile_id)}
                    )
                  ]
                elsif user_segment
                  %[
                    user_id IN (
                      SELECT user_id
                      FROM segment_current_users
                      WHERE segment_id = #{escape(user_segment)}
                        AND profile_id = #{escape(profile_id)}
                    )
                  ]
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
      ]

      select = count ? 'COUNT(events.id)' : %[
        events.id,
        name,
        IFNULL(active_users, 0) AS active_users,
        IFNULL(total_events, 0) AS total_events,
        IFNULL(avg_times_per_user, 0) AS avg_times_per_user,
        IFNULL(avg_score, 0) AS avg_score,
        event_weights.weight AS weight,
        IFNULL(event_weights.weight, 0) * IFNULL(total_events, 0) AS total_score,
        IFNULL(active_groups, 0) AS active_groups
      ]

      join = active_users ? 'INNER JOIN' : 'LEFT JOIN'

      query(%[
        SELECT #{select}
        FROM events
        LEFT JOIN (
          SELECT
            event_id AS id,
            COUNT(DISTINCT group_id) AS active_groups,
            COUNT(eut.user_id) AS active_users,
            CAST(SUM(count) AS UNSIGNED) AS total_events,
            SUM(count) / COUNT(eut.user_id) as avg_times_per_user,
            AVG(score) AS avg_score
          FROM profile_users
          INNER JOIN #{table} eut USING (user_id)
          #{join} user_calculations USING (user_id, profile_id)
          LEFT JOIN user_groups USING (user_id)
          WHERE profile_id = ?
            AND user_id NOT IN (#{BLACKLISTED_USERS})
            AND user_id NOT IN (#{BLACKLISTED_GROUP_USERS})
            AND raw_score > 0
            AND #{group}
            AND #{segment}
          GROUP BY event_id
        ) event_scores USING (id)
        LEFT JOIN event_weights
        ON events.id = event_weights.event_id
        AND event_weights.profile_id = ?
        WHERE #{where}
        #{sort}
      ], *args).to_a
    end
  end
end
