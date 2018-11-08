module ReportingDB
  module AccountQueries
    include Snippets

    def top_accounts(profile_id, trait_scope:, **options)
      if trait_scope == 'user'
        top_accounts_with_user_scoped_name(profile_id, **options)
      else
        top_accounts_with_group_scoped_name(profile_id, **options)
      end
    end

    def top_accounts_with_user_scoped_name(profile_id, display_trait:, limit: 10, offset: 0, order: 'DESC', lookback: 7)
      query(%[
        SELECT
          user_groups.group_id AS id,
          MIN(trv.last_value) AS name,
          AVG(IF(score > 0, score, NULL)) AS score,
          AVG(IF(score_yesterday > 0, score_yesterday, NULL)) AS score_yesterday,
          AVG(IF(score_last_period > 0, score_last_period, NULL)) AS score_last_period,
          AVG(IF(score > 0, score, NULL)) - AVG(IF(score_yesterday > 0, score_yesterday, NULL)) AS score_change
        FROM user_groups
        INNER JOIN (
          SELECT
            user_id,
            SUM(IF(days_since_epoch >= #{days_since_epoch} - ?, score, 0)) AS raw_score_today,
            1 - EXP(SUM(IF(days_since_epoch >= #{days_since_epoch} - ?, score, 0))
                    * (SELECT -lambda FROM score_parameters
                       WHERE duration = ?
                       AND profile_id = ?))
              AS score,
            1 - EXP(SUM(IF(days_since_epoch >= #{days_since_epoch - 1} - ? AND
                           days_since_epoch < #{days_since_epoch - 1}, score, 0))
                    * (SELECT -lambda FROM score_parameters
                       WHERE duration = ?
                       AND profile_id = ?))
              AS score_yesterday,
            1 - EXP(SUM(IF(days_since_epoch < #{days_since_epoch} - ?, score, 0))
                    * (SELECT -lambda FROM score_parameters
                       WHERE duration = ?
                       AND profile_id = ?))
              AS score_last_period
          FROM user_event_scores_by_day
          WHERE days_since_epoch >= #{days_since_epoch} - ? * 2
            AND days_since_epoch < #{days_since_epoch}
            AND profile_id = ?
          GROUP BY user_id
          HAVING raw_score_today > 0
        ) user_scores USING (user_id)
        LEFT JOIN user_traits_with_values trv
          ON trv.user_id = user_groups.user_id
          AND trv.trait_name = ?
          AND trv.last_value IS NOT NULL
        WHERE user_groups.user_id NOT IN (#{BLACKLISTED_USERS})
          AND user_groups.group_id NOT IN (#{BLACKLISTED_GROUPS})
        GROUP BY user_groups.group_id
        ORDER BY score #{escape(order)}
        LIMIT ?
        OFFSET ?
      ].squish, lookback, lookback, lookback, profile_id, lookback, lookback, profile_id,
        lookback, lookback, profile_id, lookback, profile_id, display_trait, limit, offset).to_a
    end

    def top_accounts_with_group_scoped_name(profile_id, display_trait:, limit: 10, offset: 0, order: 'DESC', lookback: 7)
      query(%[
        SELECT
          group_scores.group_id AS id,
          trv.last_value AS name,
          score,
          score_yesterday,
          score_last_period,
          score_change
        FROM (
          SELECT
            user_groups.group_id,
            AVG(IF(score > 0, score, NULL)) AS score,
            AVG(IF(score_yesterday > 0, score_yesterday, NULL)) AS score_yesterday,
            AVG(IF(score_last_period > 0, score_last_period, NULL)) AS score_last_period,
            AVG(IF(score > 0, score, NULL)) - AVG(IF(score_yesterday > 0, score_yesterday, NULL)) AS score_change
          FROM user_groups
          INNER JOIN (
            SELECT
              user_id,
              SUM(IF(days_since_epoch >= #{days_since_epoch} - ?, score, 0)) AS raw_score_today,
              1 - EXP(SUM(IF(days_since_epoch >= #{days_since_epoch} - ?, score, 0))
                      * (SELECT -lambda FROM score_parameters
                         WHERE duration = ?
                         AND profile_id = ?))
                AS score,
              1 - EXP(SUM(IF(days_since_epoch >= #{days_since_epoch - 1} - ? AND
                             days_since_epoch < #{days_since_epoch - 1}, score, 0))
                      * (SELECT -lambda FROM score_parameters
                         WHERE duration = ?
                         AND profile_id = ?))
                AS score_yesterday,
              1 - EXP(SUM(IF(days_since_epoch < #{days_since_epoch} - ?, score, 0))
                      * (SELECT -lambda FROM score_parameters
                         WHERE duration = ?
                         AND profile_id = ?))
                AS score_last_period
            FROM user_event_scores_by_day
            WHERE days_since_epoch >= #{days_since_epoch} - ? * 2
              AND days_since_epoch < #{days_since_epoch}
              AND profile_id = ?
            GROUP BY user_id
            HAVING raw_score_today > 0
          ) user_scores USING (user_id)
          WHERE user_groups.user_id NOT IN (#{BLACKLISTED_USERS})
          GROUP BY user_groups.group_id
        ) group_scores
        LEFT JOIN group_traits_with_values trv
          ON trv.group_id = group_scores.group_id
          AND trv.trait_name = ?
        WHERE group_scores.group_id NOT IN (#{BLACKLISTED_GROUPS})
        ORDER BY score #{escape(order)}
        LIMIT ?
        OFFSET ?
      ].squish, lookback, lookback, lookback, profile_id, lookback, lookback, profile_id,
        lookback, lookback, profile_id, lookback, profile_id, display_trait, limit, offset).to_a
    end

    def score_over_time_for_account(profile_id, group_id, lookback: 7)
      query(%[
        SELECT
          days_ago,
          AVG(score) AS avg_score,
          SUM(score) AS total_score
        FROM user_groups
        INNER JOIN (
          SELECT
            user_id,
            days.days_ago,
            1 - EXP(SUM(score) * (SELECT -lambda FROM score_parameters
                                  WHERE duration = ?
                                  AND profile_id = ?)) AS score
          FROM over_time_reporting_days days
          INNER JOIN (
            SELECT
              user_id,
              #{days_since_epoch} - days_since_epoch - 1 AS days_ago,
              SUM(count * weight) AS score
            FROM profile_users
            INNER JOIN user_event_counts_by_day USING (user_id)
            INNER JOIN event_weights
               ON event_weights.profile_id = ?
              AND user_event_counts_by_day.event_id = event_weights.event_id
            WHERE profile_users.profile_id = ?
            GROUP BY 1, 2
            HAVING score > 0
          ) scores ON scores.days_ago >= days.days_ago AND scores.days_ago - days.days_ago < ?
          WHERE days.days_ago <= (SELECT MAX(days_ago) FROM over_time_reporting_days) - ?
          GROUP BY user_id, days.days_ago
        ) scores USING (user_id)
        WHERE user_id NOT IN (#{BLACKLISTED_USERS})
          AND group_id = ?
        GROUP BY days_ago
        ORDER BY days_ago
      ].squish, lookback, profile_id, profile_id, profile_id, lookback, lookback, group_id).to_a
    end
  end
end
