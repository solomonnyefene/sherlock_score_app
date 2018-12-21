module ReportingDB
  module SlackbotQueries
    include Snippets

    def search_globally_for_account(user_query: '', profile_id:, lookback: 7, display_trait:, trait_scope:, limit: 10, offset: 0)
      query(%[
        SELECT id, name, score, score_yesterday, score_last_period, score_change
        FROM (
          SELECT
            user_groups.group_id AS id,
            MIN(#{trait_scope}_name.last_value) AS name,
            AVG(IF(score > 0, score, NULL)) AS score,
            AVG(IF(score_yesterday > 0, score_yesterday, NULL)) AS score_yesterday,
            AVG(IF(score_last_period > 0, score_last_period, NULL)) AS score_last_period,
            AVG(IF(score > 0, score, NULL)) - AVG(IF(score_yesterday > 0, score_yesterday, NULL)) AS score_change
          FROM user_groups
          INNER JOIN (
            SELECT
              user_id,
              SUM(IF(days_since_epoch >= #{today} - ?, score, 0)) AS raw_score_today,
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
            HAVING raw_score_today > 0
          ) user_scores USING (user_id)
          LEFT JOIN user_traits_with_values user_name
            ON user_name.user_id = user_groups.user_id
           AND user_name.trait_name = ?
          LEFT JOIN group_traits_with_values group_name
            ON group_name.group_id = user_groups.group_id
           AND group_name.trait_name = ?
          WHERE user_groups.user_id NOT IN (#{BLACKLISTED_USERS})
            AND user_groups.group_id NOT IN (#{BLACKLISTED_GROUPS})
          GROUP BY user_groups.group_id
        )
        WHERE LOWER(name) LIKE CONCAT('%', ?, '%')
        LIMIT ?
        OFFSET ?
      ].squish, lookback, lookback, lookback, profile_id, lookback, lookback, profile_id,
        lookback, lookback, profile_id, lookback, profile_id, display_trait, display_trait, user_query.downcase, limit, offset).to_a
    end
  end
end
