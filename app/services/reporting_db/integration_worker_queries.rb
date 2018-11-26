module ReportingDB
  module IntegrationWorkerQueries
    def joined_subjects(segment_id:, profile_id:, lookback: 7)
      query(%[
        SELECT
          users.id,
          tracking_id,
          users.tracking_id customer_id,
          e.last_value email,
          ROUND(score * 100, 1) AS score
        FROM segment_users_joined
        INNER JOIN users ON users.id = segment_users_joined.user_id
        LEFT JOIN (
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
        ) user_scores USING (user_id)
        LEFT JOIN user_traits_with_values e
          ON e.user_id = users.id
          AND e.trait_name = 'email'
        WHERE segment_id = ? AND profile_id = ?
      ].squish, lookback, profile_id, lookback, profile_id, segment_id, profile_id).to_a
    end

    def dropped_subjects(segment_id:, profile_id:, lookback: 7)
      query(%[
        SELECT
          users.id,
          tracking_id,
          users.tracking_id customer_id,
          e.last_value email,
          ROUND(score * 100, 1) AS score
        FROM segment_users_dropped
        INNER JOIN users ON users.id = segment_users_dropped.user_id
        LEFT JOIN (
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
        ) user_scores USING (user_id)
        LEFT JOIN user_traits_with_values e
          ON e.user_id = users.id
          AND e.trait_name = 'email'
        WHERE segment_id = ? AND profile_id = ?
      ].squish, lookback, profile_id, lookback, profile_id, segment_id, profile_id).to_a
    end

    def all_users(profile_id:, lookback: 7)
      cases = weighted_event_map(profile_id).map do |id, name|
        ", SUM(IF(event_id = #{escape(id)} AND days_since_epoch >= #{today} - #{escape(lookback)}, count, 0)) AS `#{escape(name)}`"
      end

      query(%[
        SELECT
          users.id,
          tracking_id,
          segments,
          groups,
          tv.value email,
          users.tracking_id customer_id,
          scores.*,
          score - score_yesterday AS score_change
        FROM (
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
              AS score_yesterday,
            1 - EXP(SUM(IF(days_since_epoch < #{today} - ?, score, 0))
                    * (SELECT -lambda FROM score_parameters
                       WHERE duration = ?
                       AND profile_id = ?))
              AS score_last_period
            #{cases.join(' ')}
          FROM user_event_scores_by_day
          WHERE days_since_epoch >= #{today} - ? * 2
            AND days_since_epoch < #{today}
            AND profile_id = ?
          GROUP BY user_id
        ) AS scores
        INNER JOIN users ON users.id = scores.user_id
        INNER JOIN user_groups ON user_groups.user_id = users.id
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
        LEFT JOIN (
          SELECT user_id, GROUP_CONCAT(group_id) as groups
          FROM user_groups
          GROUP BY user_id
        ) group_membership ON group_membership.user_id = users.id
      ].squish, lookback, lookback, profile_id, lookback, lookback, profile_id, lookback, lookback, profile_id, lookback, profile_id, profile_id).to_a
    end

    def all_groups(trait_scope:, **options)
      if trait_scope == 'group'
        all_groups_with_group_scoped_name(**options)
      else
        all_groups_with_user_scoped_name(**options)
      end
    end

    def all_groups_with_user_scoped_name(profile_id:, display_trait:, id_trait:, lookback: 7)
      query(%[
        SELECT
          user_groups.group_id AS id,
          MIN(tv.value) AS name,
          MIN(tvid.value) AS id_trait_value,
          IFNULL(AVG(IF(score > 0, score, NULL)), 0) AS score,
          AVG(IF(score_yesterday > 0, score_yesterday, NULL)) AS score_yesterday,
          AVG(IF(score_last_period > 0, score_last_period, NULL)) AS score_last_period,
          AVG(IF(score > 0, score, NULL)) - AVG(IF(score_yesterday > 0, score_yesterday, NULL)) AS score_change,
          IFNULL(SUM(score), 0) AS total_score,
          COUNT(*) AS total_users,
          SUM(IF(score > 0, 1, 0)) AS active_users,
          (SUM(IF(score > 0, 1, 0)) / COUNT(*)) AS active_user_percentage,
          tracking_id,
          group_segments.segments
        FROM user_groups
        INNER JOIN profile_users USING (user_id)
        INNER JOIN groups ON user_groups.group_id = groups.id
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
              AS score_yesterday,
            1 - EXP(SUM(IF(days_since_epoch < #{today} - ?, score, 0))
                    * (SELECT -lambda FROM score_parameters
                       WHERE duration = ?
                       AND profile_id = ?))
              AS score_last_period
          FROM user_event_scores_by_day
          WHERE days_since_epoch >= #{today} - ? * 2
            AND days_since_epoch < #{today}
            AND profile_id = ?
          GROUP BY user_id
        ) user_scores USING (user_id)
        LEFT JOIN user_trait_values utv
          ON utv.user_id = user_scores.user_id
         AND utv.trait_id = (SELECT id FROM user_traits WHERE name = ?)
        LEFT JOIN trait_values tv ON tv.id = utv.last_value_id
        LEFT JOIN user_trait_values utvid
          ON utvid.user_id = user_scores.user_id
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
      ].squish, lookback, lookback, profile_id, lookback, lookback, profile_id,
        lookback, lookback, profile_id, lookback, profile_id, display_trait, id_trait, profile_id, profile_id).to_a
    end

    def all_groups_with_group_scoped_name(profile_id:, display_trait:, id_trait:, lookback: 7)
      query(%[
        SELECT
          tv.value AS name,
          id_trait_value,
          group_scores.*,
          tracking_id,
          segments
        FROM (
          SELECT
            user_groups.group_id AS id,
            MIN(tvid.value) AS id_trait_value,
            IFNULL(AVG(IF(score > 0, score, NULL)), 0) AS score,
            AVG(IF(score_yesterday > 0, score_yesterday, NULL)) AS score_yesterday,
            AVG(IF(score_last_period > 0, score_last_period, NULL)) AS score_last_period,
            AVG(IF(score > 0, score, NULL)) - AVG(IF(score_yesterday > 0, score_yesterday, NULL)) AS score_change,
            IFNULL(SUM(score), 0) AS total_score,
            COUNT(*) AS total_users,
            SUM(IF(score > 0, 1, 0)) AS active_users,
            (SUM(IF(score > 0, 1, 0)) / COUNT(*)) AS active_user_percentage
          FROM user_groups
          INNER JOIN profile_users
            ON user_groups.user_id = profile_users.user_id
          LEFT JOIN user_trait_values utvid
            ON utvid.user_id = profile_users.user_id
           AND utvid.trait_id = (SELECT id FROM user_traits WHERE name = ?)
          LEFT JOIN trait_values tvid ON tvid.id = utvid.last_value_id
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
                AS score_yesterday,
              1 - EXP(SUM(IF(days_since_epoch < #{today} - ?, score, 0))
                      * (SELECT -lambda FROM score_parameters
                         WHERE duration = ?
                         AND profile_id = ?))
                AS score_last_period
            FROM user_event_scores_by_day
            WHERE days_since_epoch >= #{today} - ? * 2
              AND days_since_epoch < #{today}
              AND profile_id = ?
            GROUP BY user_id
          ) user_scores
            ON user_scores.user_id = user_groups.user_id
          WHERE profile_id = ?
          GROUP BY user_groups.group_id
        ) group_scores
        INNER JOIN groups USING (id)
        LEFT JOIN group_trait_values gtv
          ON gtv.group_id = group_scores.id
         AND gtv.trait_id = (SELECT id FROM group_traits WHERE name = ?)
        LEFT JOIN trait_values tv ON tv.id = gtv.last_value_id
        LEFT JOIN (
          SELECT group_id, GROUP_CONCAT(segment_id) as segments
          FROM segment_current_groups
          WHERE profile_id = ?
          GROUP BY group_id
        ) group_segments ON group_segments.group_id = groups.id
      ].squish, id_trait, lookback, lookback, profile_id, lookback, lookback, profile_id,
        lookback, lookback, profile_id, lookback, profile_id, profile_id,
        display_trait, profile_id).to_a
    end
  end
end
