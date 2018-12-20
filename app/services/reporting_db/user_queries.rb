module ReportingDB
  module UserQueries
    include Snippets

    def users(profile_id:, lookback: 7, by: 'score', order: 'DESC', limit: 50, offset: 0, segment_id: nil, active_users: false, group_id: nil)
      segment = if segment_id
        %[
          AND users.id IN (
            SELECT user_id
            FROM segment_current_users
            WHERE segment_id = #{escape(segment_id)}
          )
        ].squish
      end

      active = active_users ? ' AND scores.score > 0 ' : ''

      group = if group_id
        %[
          INNER JOIN user_groups
          ON user_groups.user_id = users.id
          AND user_groups.group_id = #{escape(group_id)}
        ].squish
      end

      query(%[
        SELECT
          users.id AS id,
          tracking_id,
          email.last_value AS email,
          scores.*,
          scores.score - scores.score_yesterday AS score_change,
          #{tenure_expr('first_seen.last_value')} AS first_seen,
          last_seen.last_seen AS last_seen
        FROM users
        INNER JOIN profile_users ON users.id = profile_users.user_id
        #{group}
        LEFT JOIN (
          SELECT
            user_id,
            1 - EXP(SUM(IF(days_since_epoch >= #{today} - ?, score, 0))
                    * (SELECT -lambda FROM score_parameters
                       WHERE duration = ?
                       AND profile_id = ?))
              AS score,
            1 - EXP(SUM(IF(days_since_epoch >= #{today - 1} - ? AND
                           days_since_epoch < #{today - 1}, score, 0))
                    * (SELECT -lambda FROM score_parameters
                       WHERE duration = ?
                       AND profile_id = ?))
              AS score_yesterday
          FROM user_event_scores_by_day
          WHERE days_since_epoch >= #{today} - ? * 2
            AND days_since_epoch < #{today}
            AND profile_id = ?
          GROUP BY user_id
        ) scores ON users.id = scores.user_id
        LEFT JOIN (
          SELECT user_id, #{last_active_expr} AS last_seen
          FROM user_event_counts_by_day
          GROUP BY user_id
        ) last_seen ON users.id = last_seen.user_id
        LEFT JOIN user_traits_with_values email
          ON users.id = email.user_id
          AND email.trait_name = 'email'
        LEFT JOIN user_traits_with_values first_seen
          ON users.id = first_seen.user_id
          AND first_seen.trait_name = '#{CREATED_AT_TRAIT}'
        WHERE profile_id = ?
          AND users.id NOT IN (#{BLACKLISTED_USERS})
          AND users.id NOT IN (#{BLACKLISTED_GROUP_USERS})
          #{segment}
          #{active}
        ORDER BY `#{escape(by)}` #{escape(order)}, email DESC
        LIMIT ?
        OFFSET ?
      ].squish, lookback, lookback, profile_id, lookback, lookback,
        profile_id, lookback, profile_id, profile_id, limit, offset).to_a
    end

    def user_search(query, profile_id, lookback, limit: 5, offset: 0)
      query(%[
        SELECT
          users.id AS id,
          tracking_id,
          user_email.last_value AS email,
          user_name.last_value AS name,
          score,
          (score - score_last_period) as score_change
        FROM users
        LEFT JOIN user_traits_with_values user_email
           ON user_email.user_id = users.id
          AND user_email.trait_name = 'email'
        LEFT JOIN user_traits_with_values user_name
          ON user_name.user_id = users.id
         AND user_name.trait_name = 'name' 
        LEFT JOIN (
          SELECT
            user_id,
            1 - EXP(SUM(IF(days_since_epoch >= #{today} - ?, score, 0))
                    * (SELECT -lambda FROM score_parameters
                       WHERE duration = ?
                       AND profile_id = ?))
              AS score,
            1 - EXP(SUM(IF(days_since_epoch < #{today} - ?, score, 0))
                    * (SELECT -lambda FROM score_parameters
                        WHERE duration = ?
                        AND profile_id = ?))
              AS score_last_period
          FROM user_event_scores_by_day
          WHERE days_since_epoch >= #{today} - ? * 2
            AND days_since_epoch < #{today}
            AND profile_id = ?
            AND user_id NOT IN (#{BLACKLISTED_USERS})
            AND user_id NOT IN (#{BLACKLISTED_GROUP_USERS})
          GROUP BY user_id
        ) user_scores ON user_scores.user_id = users.id
        WHERE LOWER(user_email.last_value) LIKE LOWER(CONCAT('%', ?, '%'))
          OR LOWER(tracking_id) LIKE LOWER(CONCAT('%', ?, '%'))
          OR LOWER(user_name.last_value) LIKE LOWER(CONCAT('%', ?, '%'))
        ORDER BY score DESC
        LIMIT ?
        OFFSET ?
      ].squish, lookback, lookback, profile_id, lookback, lookback, profile_id,
        lookback, profile_id, query, query, query, limit, offset).to_a
    end

    def user_adoption_rate(profile_id, user_id, lookback)
      query(%[
        SELECT
          COUNT(DISTINCT event_weights.event_id) AS scoring_profile_events,
          COUNT(DISTINCT event_counts.event_id) AS overall_scored_events,
          COUNT(DISTINCT recent_event_counts.event_id) AS recently_scored_events
        FROM event_weights
        LEFT JOIN user_event_counts_by_day recent_event_counts
          ON event_weights.event_id = recent_event_counts.event_id
          AND recent_event_counts.user_id = ?
          AND days_since_epoch >= #{today} - ? - 1
        LEFT JOIN user_event_counts_all_time event_counts
          ON event_weights.event_id = event_counts.event_id
          AND event_counts.user_id = ?
        WHERE profile_id = ?
      ].squish, user_id, lookback, user_id, profile_id).first
    end

    def user_stats(profile_id, lookback, segment_id: nil, active_users: false)
      segment = if segment_id
        %[
          AND users.id IN (
            SELECT user_id
            FROM segment_current_users
            WHERE segment_id = #{escape(segment_id)}
          )
        ].squish
      end
      
      active = active_users ? ' AND score > 0 ' : ''

      query(%[
        SELECT
          SUM(IF(score, 1, 0)) AS active_users,
          SUM(IF(score_yesterday, 1, 0)) AS active_users_yesterday,
          AVG(IF(score, score, NULL)) AS avg_score,
          AVG(IF(score_yesterday, score_yesterday, NULL)) AS avg_score_yesterday,
          AVG(IF(score, events.count, NULL)) AS avg_unique_events,
          (
            AVG(IF(score, events.count, NULL)) /
            (SELECT count(*) FROM event_weights WHERE profile_id = ?)
          ) AS avg_overall_adoption_rate,
          (
            AVG(IF(score, scores.event_count, NULL)) /
            (SELECT count(*) FROM event_weights WHERE profile_id = ?)
          ) AS avg_adoption_rate
        FROM users
        INNER JOIN profile_users ON profile_users.user_id = users.id
        LEFT JOIN (
          SELECT
            user_id,
            COUNT(DISTINCT event_id) AS event_count,
            1 - EXP(SUM(IF(days_since_epoch >= #{today} - ?, score, 0))
                    * (SELECT -lambda FROM score_parameters
                        WHERE duration = ?
                        AND profile_id = ?))
              AS score,
            1 - EXP(SUM(IF(days_since_epoch >= #{today - 1} - ? AND
                            days_since_epoch < #{today - 1}, score, 0))
                    * (SELECT -lambda FROM score_parameters
                        WHERE duration = ?
                        AND profile_id = ?))
              AS score_yesterday
          FROM user_event_scores_by_day
          WHERE days_since_epoch >= #{today} - ? - 1
            AND days_since_epoch < #{today}
            AND profile_id = ?
          GROUP BY user_id
        ) scores ON users.id = scores.user_id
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
      ].squish, profile_id, profile_id, lookback, lookback, profile_id, lookback, lookback,
        profile_id, lookback, profile_id, profile_id, profile_id).to_a.first
    end

    def count_users(profile_id:, segment_id: nil, active_users: false, lookback: nil, group_id: nil)
      segment = if segment_id
        %[
          AND id IN (
            SELECT user_id
            FROM segment_current_users
            WHERE segment_id = #{escape(segment_id)}
          )
        ].squish
      end

      group = if group_id
        %[
          INNER JOIN user_groups
          ON user_groups.user_id = users.id
          AND user_groups.group_id = #{escape(group_id)}
        ].squish
      end
      
      if active_users
        return query(%[
          SELECT count(*)
          FROM users
          INNER JOIN profile_users ON users.id = profile_users.user_id
          #{group}
          INNER JOIN (
            SELECT
              user_id,
              1 - EXP(SUM(IF(days_since_epoch >= #{today} - ?, score, 0))
                * (SELECT -lambda FROM score_parameters
                    WHERE duration = ?
                    AND profile_id = ?))
              AS score
            FROM user_event_scores_by_day
            WHERE days_since_epoch >= #{today} - ? * 2
              AND days_since_epoch < #{today}
              AND profile_id = ?
            GROUP BY user_id
          ) scores USING (user_id)
          WHERE profile_id = ?
            AND score > 0
            AND user_id NOT IN (#{BLACKLISTED_USERS})
            AND user_id NOT IN (#{BLACKLISTED_GROUP_USERS})
        ].squish, lookback, lookback, profile_id,
          lookback, profile_id, profile_id).first.values.first.to_i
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
      ].squish, profile_id).first.values.first.to_i
    end

    def count_new_users(profile_id:, segment_id: nil)
      segment = if segment_id
        %[
          AND user_id IN (
            SELECT user_id
            FROM segment_current_users
            WHERE segment_id = #{escape(segment_id)}
          )
        ].squish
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
            WHERE days_since_epoch = #{today} - 1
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
      ].squish, profile_id).first.values.first.to_i
    end
  end
end
