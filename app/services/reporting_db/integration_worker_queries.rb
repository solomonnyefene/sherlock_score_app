module ReportingDB
  module IntegrationWorkerQueries
    def joined_subjects(segment_id:, profile_id:)
      query(%[
        SELECT
          users.id,
          tracking_id,
          tracking_id customer_id,
          e.last_value email,
          ROUND(score * 100, 1) AS score
        FROM segment_current_users c
        LEFT JOIN segment_previous_users p USING (profile_id, segment_id, user_id)
        LEFT JOIN user_calculations USING (user_id, profile_id)
        INNER JOIN users ON users.id = user_id
        LEFT JOIN user_traits_with_values e
          ON e.user_id = users.id
          AND e.trait_name = 'email'
        WHERE c.segment_id = ? AND c.profile_id = ?
          AND p.profile_id IS NULL AND p.segment_id IS NULL AND p.user_id IS NULL
      ], segment_id, profile_id).to_a
    end

    def dropped_subjects(segment_id:, profile_id:)
      query(%[
        SELECT
          users.id,
          tracking_id,
          tracking_id customer_id,
          e.last_value email,
          ROUND(score * 100, 1) AS score
        FROM segment_previous_users p
        LEFT JOIN segment_current_users c USING (profile_id, segment_id, user_id)
        LEFT JOIN user_calculations USING (user_id, profile_id)
        INNER JOIN users ON users.id = user_id
        LEFT JOIN user_traits_with_values e
          ON e.user_id = users.id
          AND e.trait_name = 'email'
        WHERE p.segment_id = ? AND p.profile_id = ?
          AND c.profile_id IS NULL AND c.segment_id IS NULL AND c.user_id IS NULL
      ], segment_id, profile_id).to_a
    end

    def all_users(profile_id:, lookback: 7)
      # FIXME: what if event names clash with a field in the SELECT list?
      # FIXME: should event counts include today?
      # FIXME: should this include inactive users from the profile?
      # FIXME: should this respect the blacklists?

      cases = weighted_event_map(profile_id).map do |id, name|
        ", CAST(SUM(IF(event_id = #{escape(id)}, count, 0)) AS UNSIGNED) AS `#{escape(name)}`"
      end

      query(%[
        SELECT
          users.id,
          tracking_id,
          segments,
          CAST(group_id AS CHAR) groups,
          tv.value email,
          users.tracking_id customer_id,
          score,
          score_yesterday,
          score_last_period,
          event_cases.*,
          score_change
        FROM user_calculations
        LEFT JOIN (
          SELECT
            user_id
            #{cases.join(' ')}
          FROM user_event_scores_by_day
          WHERE days_since_epoch >= #{today} - ?
            AND days_since_epoch < #{today}
            AND profile_id = ?
          GROUP BY 1
        ) event_cases USING (user_id)
        INNER JOIN users ON users.id = user_calculations.user_id
        LEFT JOIN user_trait_values utv
           ON utv.user_id = users.id
          AND utv.trait_id = (SELECT id FROM user_traits WHERE name = 'email')
        LEFT JOIN trait_values tv ON tv.id = utv.last_value_id
        LEFT JOIN (
          SELECT user_id, GROUP_CONCAT(segment_id) as segments
          FROM segment_current_users
          WHERE profile_id = ?
          GROUP BY user_id
        ) user_segments ON user_segments.user_id = users.id
        LEFT JOIN user_groups ON user_groups.user_id = users.id
        WHERE profile_id = ?
        ORDER BY 1
      ], lookback, profile_id, profile_id, profile_id).to_a
    end

    def all_groups(profile_id:, display_trait:, trait_scope:, id_trait:)
      # FIXME: should this include groups with no users?
      # FIXME: should total_score be SUM(raw_score)?
      # FIXME: use groups.tracking_id as id_trait_value

      query(%[
        SELECT
          user_groups.group_id AS id,
          MIN(#{trait_scope}_name.last_value) AS name,
          MIN(tvid.value) AS id_trait_value,
          IFNULL(AVG(IF(score > 0, score, NULL)), 0) AS score,
          AVG(IF(score_yesterday > 0, score_yesterday, NULL)) AS score_yesterday,
          AVG(IF(score_last_period > 0, score_last_period, NULL)) AS score_last_period,
          IFNULL(AVG(IF(score > 0, score, NULL)), 0) - IFNULL(AVG(IF(score_yesterday > 0, score_yesterday, NULL)), 0) AS score_change,
          IFNULL(SUM(score), 0) AS total_score,
          COUNT(*) AS total_users,
          CAST(SUM(IF(score > 0, 1, 0)) AS UNSIGNED) AS active_users,
          (SUM(IF(score > 0, 1, 0)) / COUNT(*)) AS active_user_percentage,
          tracking_id,
          group_segments.segments
        FROM user_groups
        INNER JOIN profile_users USING (user_id)
        LEFT JOIN user_calculations USING (user_id, profile_id)
        INNER JOIN groups ON user_groups.group_id = groups.id
        LEFT JOIN user_traits_with_values user_name
          ON user_name.user_id = user_groups.user_id
         AND user_name.trait_name = ?
        LEFT JOIN group_traits_with_values group_name
          ON group_name.group_id = user_groups.group_id
          AND group_name.trait_name = ?
        LEFT JOIN user_trait_values utvid
          ON utvid.user_id = user_groups.user_id
         AND utvid.trait_id = (SELECT id FROM user_traits WHERE name = ?)
        LEFT JOIN trait_values tvid ON tvid.id = utvid.last_value_id
        LEFT JOIN (
          SELECT group_id, GROUP_CONCAT(segment_id) as segments
          FROM segment_current_groups
          WHERE profile_id = ?
          GROUP BY group_id
        ) group_segments ON group_segments.group_id = user_groups.group_id
        WHERE profile_id = ?
        GROUP BY user_groups.group_id
      ], display_trait, display_trait, id_trait, profile_id, profile_id).to_a
    end
  end
end
