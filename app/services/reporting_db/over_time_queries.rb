module ReportingDB
  module OverTimeQueries
    include Snippets

    def score_over_time_for_user(profile_id, user_id)
      # FIXME: check for off-by-one error
      query(%[
        SELECT
          #{today} - days_since_epoch - 1 AS days_ago,
          score
        FROM user_calculations_over_time
        WHERE profile_id = ?
          AND user_id = ?
          AND days_since_epoch < #{today}
        ORDER BY 1
      ], profile_id, user_id).to_a
    end

    def score_over_time_for_account(profile_id, group_id)
      # FIXME: check for off-by-one error
      query(%[
        SELECT
          #{today} - days_since_epoch - 1 AS days_ago,
          AVG(IF(score > 0, score, NULL)) AS avg_score,
          SUM(IF(score > 0, score, NULL)) AS total_score
        FROM user_groups
        INNER JOIN user_calculations_over_time USING (user_id)
        WHERE profile_id = ?
          AND group_id = ?
          AND user_id NOT IN (#{BLACKLISTED_USERS})
          AND days_since_epoch < #{today}
        GROUP BY 1
        ORDER BY 1
      ], profile_id, group_id).to_a
    end

    def score_over_time(profile_id, **_options)
      # FIXME: check for off-by-one error
      # FIXME: should the average score only consider active users? i.e. AVG(IF(score > 0, score, NULL))
      query(%[
        SELECT
          #{today} - days_since_epoch - 1 AS days_ago,
          AVG(score) AS avg_score,
          CAST(SUM(raw_score) AS UNSIGNED) AS total_score,
          CAST(SUM(IF(raw_score > 0, 1, 0)) AS UNSIGNED) AS active_users,
          COUNT(DISTINCT CASE WHEN raw_score > 0 THEN group_id ELSE NULL END) AS active_groups
        FROM user_calculations_over_time
        LEFT JOIN user_groups USING (user_id)
        WHERE profile_id = ?
          AND user_id NOT IN (#{BLACKLISTED_USERS})
          AND (group_id IS NULL OR group_id NOT IN (#{BLACKLISTED_GROUPS}))
          AND days_since_epoch < #{today}
        GROUP BY days_ago
        ORDER BY days_ago
      ], profile_id).to_a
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
  end
end
