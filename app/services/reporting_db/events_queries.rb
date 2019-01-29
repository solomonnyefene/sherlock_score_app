module ReportingDB
  module EventsQueries
    include Snippets

    def count_events
      # FIXME: should take filters into consideration
      # when we use this for pagination
      query('SELECT COUNT(*) FROM events').first.values.first.to_i
    end

    def find_event(id, profile_id:, lookback:)
      table = case lookback.to_i
              when -1
                'user_event_counts_all_time'
              when 0
                %[
                  (
                    SELECT user_id, SUM(count) AS count
                    FROM user_event_counts_by_day
                    WHERE days_since_epoch = #{today}
                      AND event_id = #{escape(id)}
                    GROUP BY 1
                  )
                ]
              else
                %[
                  (
                    SELECT user_id, SUM(count) AS count
                    FROM user_event_counts_by_day
                    WHERE days_since_epoch >= #{today} - #{escape(lookback)}
                      AND days_since_epoch < #{today}
                      AND event_id = #{escape(id)}
                    GROUP BY 1
                  )
                ]
              end

      query(%[
        SELECT
          id,
          name,
          IFNULL(total_users, 0) AS total_users,
          IFNULL(total_events, 0) AS total_events,
          IFNULL(avg_times_per_user, 0.0) AS avg_times_per_user,
          IFNULL(avg_score, 0.0) AS avg_score,
          IFNULL(weight * total_events, 0) AS total_score
        FROM events
        LEFT JOIN (
          SELECT
            COUNT(*) AS total_users,
            CAST(SUM(count) AS UNSIGNED) AS total_events,
            SUM(count) / COUNT(*) as avg_times_per_user,
            AVG(score) AS avg_score
          FROM profile_users
          INNER JOIN #{table} eut USING (user_id)
          LEFT JOIN user_calculations USING (user_id, profile_id)
          LEFT JOIN user_groups USING (user_id)
          WHERE profile_id = ?
            AND user_id NOT IN (#{BLACKLISTED_USERS})
            AND (group_id IS NULL OR group_id NOT IN (#{BLACKLISTED_GROUPS}))
        ) event_scores ON 1=1
        LEFT JOIN event_weights ON event_id = ? AND profile_id = ?
        WHERE id = ?
      ], profile_id, id, profile_id, id).first
    end

    def over_time_for_event(event_id:, profile_id:)
      # FIXME: check for off-by-one error
      # FIXME: review whether counts for today should be included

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

    def events_by_type(type, profile_id:, lookback:, by: 'total_users', order: 'DESC', limit: 50, offset: 0, group_id: nil, group_segment: nil, user_id: nil, user_segment: nil, active_users: false)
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

      user  = if user_id
                "AND user_id = #{escape(user_id)}"
              else
                "AND user_id NOT IN (#{BLACKLISTED_USERS})"
              end

      group = if group_id
                "AND group_id = #{escape(group_id)}"
              elsif !user_id
                "AND (group_id IS NULL OR group_id NOT IN (#{BLACKLISTED_GROUPS}))"
              end

      segment = if group_segment
                  %[
                    AND group_id IN (
                      SELECT group_id
                      FROM segment_current_groups
                      WHERE segment_id = #{escape(group_segment)}
                        AND profile_id = #{escape(profile_id)}
                    )
                  ]
                elsif user_segment
                  %[
                    AND user_id IN (
                      SELECT user_id
                      FROM segment_current_users
                      WHERE segment_id = #{escape(user_segment)}
                        AND profile_id = #{escape(profile_id)}
                    )
                  ]
                end

      where = case type&.to_sym
              when :scored
                "events.id IN (SELECT event_id FROM event_weights WHERE profile_id = #{escape(profile_id)})"
              when :nonscored
                "events.id NOT IN (SELECT event_id FROM event_weights WHERE profile_id = #{escape(profile_id)})"
              else
                '1=1'
              end

      active = 'AND score > 0' if active_users

      query(%[
        SELECT
          events.id,
          name,
          IFNULL(total_users, 0) AS total_users,
          IFNULL(CAST(total_events AS UNSIGNED), 0) AS total_events,
          IFNULL(avg_times_per_user, 0.0) AS avg_times_per_user,
          IFNULL(avg_score, 0.0) AS avg_score,
          weight,
          IFNULL(weight * total_events, 0) AS total_score,
          IFNULL(total_groups, 0) AS total_groups,
          IFNULL(weight * total_events / (
            SELECT SUM(count * weight)
            FROM profile_users
            INNER JOIN #{table} eut USING (user_id)
            INNER JOIN event_weights USING (event_id, profile_id)
            LEFT JOIN user_calculations USING (user_id, profile_id)
            LEFT JOIN user_groups USING (user_id)
            WHERE profile_id = ?
              #{user}
              #{group}
              #{active}
              #{segment}
          ), 0.0) AS percentage_of_total_score
        FROM events
        LEFT JOIN (
          SELECT
            event_id AS id,
            COUNT(DISTINCT group_id) AS total_groups,
            COUNT(*) AS total_users,
            SUM(count) AS total_events,
            SUM(count) / COUNT(*) as avg_times_per_user,
            AVG(score) AS avg_score
          FROM profile_users
          INNER JOIN #{table} eut USING (user_id)
          LEFT JOIN user_calculations USING (user_id, profile_id)
          LEFT JOIN user_groups USING (user_id)
          WHERE profile_id = ?
            #{user}
            #{group}
            #{active}
            #{segment}
          GROUP BY event_id
        ) event_scores USING (id)
        LEFT JOIN event_weights ON events.id = event_weights.event_id AND event_weights.profile_id = ?
        WHERE #{where}
        ORDER BY `#{escape(by)}` #{escape(order)}, id
        LIMIT ?
        OFFSET ?
      ], profile_id, profile_id, profile_id, limit, offset).to_a
    end

    def event_breakdown_for_user(profile_id, user_id, lookback: 7, order: 'DESC', by: 'event_score', limit: 1000, offset: 0)
      lookback = lookback.to_i
      if lookback == -1
        query(%[
          SELECT
            events.id,
            events.name,
            IFNULL(weight, 0) AS weight,
            CAST(counts AS UNSIGNED) counts,
            IFNULL(counts * weight, 0) AS event_score,
            IFNULL(
              100 * counts * weight / (
                SELECT SUM(count * weight)
                FROM user_event_counts_all_time
                INNER JOIN event_weights USING (event_id)
                WHERE profile_id = ?
                  AND user_id = ?
              ),
              0.0
            ) AS percentage_of_total_score
          FROM (
            SELECT
              event_id AS id,
              count AS counts
            FROM user_event_counts_all_time
            WHERE user_id = ?
          ) AS uec
          INNER JOIN events USING (id)
          LEFT JOIN event_weights AS weights ON events.id = weights.event_id AND profile_id = ?
          ORDER BY `#{escape(by)}` #{escape(order)}, events.name
          LIMIT ?
          OFFSET ?
        ], profile_id, user_id, user_id, profile_id, limit, offset).to_a
      else
        today_filter = "AND days_since_epoch < #{today}" if lookback > 0

        query(%[
          SELECT
            events.id,
            events.name,
            IFNULL(weight, 0) AS weight,
            CAST(counts AS UNSIGNED) counts,
            IFNULL(counts * weight, 0) AS event_score,
            IFNULL(
              100 * counts * weight / (
                SELECT SUM(count * weight)
                FROM user_event_counts_by_day
                INNER JOIN event_weights USING (event_id)
                WHERE days_since_epoch >= #{today} - ?
                  #{today_filter}
                  AND profile_id = ?
                  AND user_id = ?
              ),
              0.0
            ) AS percentage_of_total_score
          FROM (
            SELECT
              event_id AS id,
              SUM(count) AS counts
            FROM user_event_counts_by_day
            WHERE days_since_epoch >= #{today} - ?
              #{today_filter}
              AND user_id = ?
            GROUP BY event_id
          ) AS uec
          INNER JOIN events USING (id)
          LEFT JOIN event_weights AS weights ON events.id = weights.event_id AND profile_id = ?
          ORDER BY `#{escape(by)}` #{escape(order)}, events.name
          LIMIT ?
          OFFSET ?
        ], lookback, profile_id, user_id, lookback, user_id, profile_id, limit, offset).to_a
      end
    end

    def score_breakdown(profile_id, lookback: 7, by: 'percentage_of_total_score', order: 'DESC')
      # FIXME: raw_score is eventually consistent but counts are not, so percentage_of_total_score might go over 100%

      query(
        %[
          SELECT
            e.id,
            name,
            weight,
            CAST(IFNULL(counts, 0) AS UNSIGNED) counts,
            CAST(IFNULL(counts * weight, 0) AS UNSIGNED) event_score,
            IFNULL(counts * weight * 100 / (
              SELECT SUM(raw_score)
              FROM user_calculations
              WHERE profile_id = ?
                AND user_id NOT IN (#{BLACKLISTED_USERS})
                AND user_id NOT IN (#{BLACKLISTED_GROUP_USERS})
            ), 0) AS percentage_of_total_score
          FROM event_weights w
          INNER JOIN events e ON e.id = w.event_id
          LEFT JOIN (
            SELECT
              event_id AS id,
              SUM(count) AS counts
            FROM user_event_scores_by_day
            WHERE days_since_epoch >= #{today} - ?
              AND days_since_epoch < #{today}
              AND profile_id = ?
              AND user_id NOT IN (#{BLACKLISTED_USERS})
              AND user_id NOT IN (#{BLACKLISTED_GROUP_USERS})
            GROUP BY event_id
          ) stats USING (id)
          WHERE profile_id = ?
          ORDER BY `#{escape(by)}` #{escape(order)}, weight DESC
        ], profile_id, lookback, profile_id, profile_id
      ).to_a
    end

    def weighted_event_map(profile_id)
      query(%[
        SELECT id, name
        FROM events
        WHERE id IN (SELECT event_id FROM event_weights WHERE profile_id = #{escape(profile_id)})
      ]).each_with_object({}) do |row, acc|
        acc[row['id']] = row['name']
      end
    end

    def event_weights(profile_id)
      query(%[
        SELECT id, name, weight
        FROM event_weights
        JOIN events ON event_weights.event_id = events.id
        WHERE profile_id = ?
      ], profile_id).to_a
    end
  end
end
