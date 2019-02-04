module ReportingDB
  module UserQueries
    include Snippets

    def users(profile_id:, by: 'score', order: 'DESC', limit: 50, offset: 0, segment_id: nil, active_users: false, user_id: nil, group_id: nil, red_hot: nil, ice_cold: nil)
      segment = if segment_id
        %[
          AND users.id IN (
            SELECT user_id
            FROM segment_current_users
            WHERE segment_id = #{escape(segment_id)}
              AND profile_id = #{escape(profile_id)}
          )
        ]
      end

      active = 'AND score > 0' if active_users

      users = if user_id.is_a?(Array)
                "AND users.id IN (#{user_id.map { |id| escape(id) }.join(', ')})"
              elsif user_id
                "AND users.id = (#{escape(user_id)})"
              else
                %[
                  AND users.id NOT IN (#{BLACKLISTED_USERS})
                  AND users.id NOT IN (#{BLACKLISTED_GROUP_USERS})
                ]
              end

      group = if group_id
        %[
          INNER JOIN user_groups
          ON user_groups.user_id = users.id
          AND user_groups.group_id = #{escape(group_id)}
        ]
      end

      by = 'LOWER(display_name)' if by == 'display_name'

      hot = red_hot ? ' AND score_change > 0.1 ' : ''
      cold = ice_cold ? ' AND score_change < -0.1 ' : ''

      query(%[
        SELECT
          users.id AS id,
          score,
          score_yesterday,
          score_last_period,
          score_change,
          #{tenure_expr('first_seen.last_value')} AS first_seen,
          last_seen.last_seen AS last_seen,
          name.last_value AS name,
          email.last_value AS email,
          users.tracking_id AS tracking_id,
          COALESCE(name.last_value, email.last_value, users.tracking_id) AS display_name
        FROM users
        INNER JOIN profile_users ON users.id = profile_users.user_id
        LEFT JOIN user_calculations USING (user_id, profile_id)
        LEFT JOIN user_traits_with_values name ON users.id = name.user_id AND name.trait_name = 'name'
        LEFT JOIN user_traits_with_values email ON users.id = email.user_id AND email.trait_name = 'email'
        #{group}
        LEFT JOIN (
          SELECT user_id, #{last_active_expr} AS last_seen
          FROM user_event_scores_by_day
          WHERE profile_id = ?
          GROUP BY user_id
        ) last_seen ON users.id = last_seen.user_id
        LEFT JOIN user_traits_with_values first_seen
          ON users.id = first_seen.user_id
          AND first_seen.trait_name = '#{CREATED_AT_TRAIT}'
        WHERE profile_id = ?
          #{users}
          #{segment}
          #{active}
          #{hot}
          #{cold}
        ORDER BY #{escape(by)} #{escape(order)}, users.id
        LIMIT ?
        OFFSET ?
      ], profile_id, profile_id, limit, offset).to_a
    end

    def user_search(query, profile_id, limit: 5)
      query(%[
        SELECT
          users.id AS id,
          tracking_id,
          user_email.last_value AS email,
          user_name.last_value AS name,
          score,
          score_change
        FROM users
        LEFT JOIN user_traits_with_values user_email
           ON user_email.user_id = users.id
          AND user_email.trait_name = 'email'
        LEFT JOIN user_traits_with_values user_name
          ON user_name.user_id = users.id
         AND user_name.trait_name = 'name'
        LEFT JOIN user_calculations ON users.id = user_calculations.user_id AND profile_id = ?
        WHERE LOWER(user_email.last_value) LIKE LOWER(CONCAT('%', ?, '%'))
          OR LOWER(tracking_id) LIKE LOWER(CONCAT('%', ?, '%'))
          OR LOWER(user_name.last_value) LIKE LOWER(CONCAT('%', ?, '%'))
        ORDER BY score DESC, users.id
        LIMIT ?
      ], profile_id, query, query, query, limit).to_a
    end

    def user_adoption_rate(profile_id, user_id, lookback)
      # FIXME: should this include events from today?
      # FIXME: should this respect the blacklists?
      query(%[
        SELECT
          COUNT(DISTINCT event_weights.event_id) AS scoring_profile_events,
          COUNT(DISTINCT event_counts.event_id) AS overall_scored_events,
          COUNT(DISTINCT recent_event_counts.event_id) AS recently_scored_events
        FROM event_weights
        LEFT JOIN user_event_counts_by_day recent_event_counts
          ON event_weights.event_id = recent_event_counts.event_id
          AND recent_event_counts.user_id = ?
          AND days_since_epoch >= #{today} - ?
        LEFT JOIN user_event_counts_all_time event_counts
          ON event_weights.event_id = event_counts.event_id
          AND event_counts.user_id = ?
        WHERE profile_id = ?
      ], user_id, lookback, user_id, profile_id).first
    end

    def user_stats(profile_id, lookback, segment_id: nil, active_users: false)
      # FIXME: should the adoption rate calculations and avg_unique_events include inactive users (score = 0)?
      # FIXME: should the event counts include today?

      segment = if segment_id
        %[
          AND users.id IN (
            SELECT user_id
            FROM segment_current_users
            WHERE segment_id = #{escape(segment_id)}
              AND profile_id = #{escape(profile_id)}
          )
        ]
      end
      
      active = active_users ? ' AND score > 0 ' : ''

      query(%[
        SELECT
          IFNULL(CAST(SUM(IF(score, 1, 0)) AS UNSIGNED), 0) AS active_users,
          IFNULL(CAST(SUM(IF(score_yesterday, 1, 0)) AS UNSIGNED), 0) AS active_users_yesterday,
          IFNULL(AVG(IF(score, score, NULL)), 0.0) AS avg_score,
          IFNULL(AVG(IF(score_yesterday, score_yesterday, NULL)), 0.0) AS avg_score_yesterday,
          IFNULL(AVG(IF(score, events.count, NULL)), 0.0) AS avg_unique_events,
          IFNULL(
            AVG(IF(score, events.count, NULL)) /
            (SELECT count(*) FROM event_weights WHERE profile_id = ?)
          , 0.0) AS avg_overall_adoption_rate,
          IFNULL(
            AVG(IF(score, events_by_day.count, NULL)) /
            (SELECT count(*) FROM event_weights WHERE profile_id = ?)
          , 0.0) AS avg_adoption_rate
        FROM users
        INNER JOIN profile_users ON profile_users.user_id = users.id
        LEFT JOIN user_calculations USING (user_id, profile_id)
        LEFT JOIN (
          SELECT
            user_id,
            COUNT(DISTINCT event_id) AS count
          FROM user_event_scores_by_day
          WHERE days_since_epoch >= #{today} - ?
            AND days_since_epoch < #{today}
            AND profile_id = ?
          GROUP BY user_id
        ) events_by_day ON users.id = events_by_day.user_id
        LEFT JOIN (
          SELECT
            user_id,
            COUNT(event_counts.event_id) AS count
          FROM user_event_counts_all_time event_counts
          INNER JOIN event_weights
            ON event_counts.event_id = event_weights.event_id
          WHERE event_weights.profile_id = ?
          GROUP BY user_id
        ) events ON users.id = events.user_id
        WHERE profile_id = ?
          AND users.id NOT IN (#{BLACKLISTED_USERS})
          AND users.id NOT IN (#{BLACKLISTED_GROUP_USERS})
          #{segment}
          #{active}
      ], profile_id, profile_id, lookback, profile_id, profile_id, profile_id).to_a.first
    end

    def count_users(profile_id:, segment_id: nil, active_users: false, group_id: nil)
      segment = if segment_id
        %[
          AND id IN (
            SELECT user_id
            FROM segment_current_users
            WHERE segment_id = #{escape(segment_id)}
              AND profile_id = #{escape(profile_id)}
          )
        ]
      end

      group = if group_id
        %[
          INNER JOIN user_groups
          ON user_groups.user_id = users.id
          AND user_groups.group_id = #{escape(group_id)}
        ]
      end

      if active_users
        return query(%[
          SELECT count(*)
          FROM users
          INNER JOIN profile_users ON users.id = profile_users.user_id
          INNER JOIN user_calculations USING (user_id, profile_id)
          #{group}
          WHERE profile_id = ?
            AND score > 0
            AND user_id NOT IN (#{BLACKLISTED_USERS})
            AND user_id NOT IN (#{BLACKLISTED_GROUP_USERS})
        ], profile_id).first.values.first.to_i
      end

      query(%[
        SELECT count(*)
        FROM users
        INNER JOIN profile_users ON profile_users.user_id = users.id
        #{group}
        WHERE profile_id = ?
          AND id NOT IN (#{BLACKLISTED_USERS})
          AND id NOT IN (#{BLACKLISTED_GROUP_USERS})
          #{segment}
      ], profile_id).first.values.first.to_i
    end

    def count_new_users(profile_id:, segment_id: nil)
      segment = if segment_id
        %[
          AND user_id IN (
            SELECT user_id
            FROM segment_current_users
            WHERE segment_id = #{escape(segment_id)}
              AND profile_id = #{escape(profile_id)}
          )
        ]
      end

      query(%[
        SELECT COUNT(*)
        FROM profile_users
        WHERE profile_id = ?
        AND user_id IN (
          SELECT user_id
          FROM (
            SELECT user_id, SUM(COUNT) event_count
            FROM user_event_counts_by_day
            WHERE days_since_epoch = #{today}
            GROUP BY 1
          ) total_events_today
          INNER JOIN (
            SELECT user_id, SUM(COUNT) event_count
            FROM user_event_counts_all_time
            GROUP BY 1
          ) total_events_ever USING (user_id)
          WHERE total_events_today.event_count = total_events_ever.event_count
        )
        AND user_id NOT IN (#{BLACKLISTED_USERS})
        AND user_id NOT IN (#{BLACKLISTED_GROUP_USERS})
        #{segment}
      ], profile_id).first.values.first.to_i
    end

    def new_users(profile_id, lookback)
      query(%[
        SELECT
          users.id AS id,
          IFNULL(score, 0) AS score,
          IFNULL(score_change, 0) AS score_change,
          name.last_value AS name,
          email.last_value AS email,
          users.tracking_id AS tracking_id,
          COALESCE(name.last_value, email.last_value, users.tracking_id) AS display_name
        FROM users
        INNER JOIN profile_users ON (users.id = profile_users.user_id)
        LEFT JOIN user_calculations USING (user_id, profile_id)
        LEFT JOIN user_traits_with_values name ON users.id = name.user_id AND name.trait_name = 'name'
        LEFT JOIN user_traits_with_values email ON users.id = email.user_id AND email.trait_name = 'email'
        WHERE profile_id = ?
        AND users.id IN (
          SELECT user_id
          FROM (
            SELECT user_id, SUM(COUNT) event_count
            FROM user_event_counts_by_day
            WHERE days_since_epoch > #{today} - ?
            GROUP BY 1
          ) total_events_in_lookback
          INNER JOIN (
            SELECT user_id, SUM(COUNT) event_count
            FROM user_event_counts_all_time
            GROUP BY 1
          ) total_events_ever USING (user_id)
          WHERE total_events_in_lookback.event_count = total_events_ever.event_count
        )
        AND users.id NOT IN (#{BLACKLISTED_USERS})
        AND users.id NOT IN (#{BLACKLISTED_GROUP_USERS})
        LIMIT 5
      ], profile_id, lookback).to_a
    end
  end
end
