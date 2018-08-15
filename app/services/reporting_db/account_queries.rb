module ReportingDB
  module AccountQueries
    def top_accounts(profile_id, display_trait:, trait_scope:, limit: 10, offset: 0, order: 'DESC', lookback: 7)
      group_select = "trv.last_value AS name"
      group_join = %[
        LEFT JOIN group_traits_resolved_values trv
          ON trv.group_id = user_groups.group_id
          AND trv.trait_name = '#{escape(display_trait)}'
      ].squish

      user_select = "MIN(trv.last_value) AS name"
      user_join = %[
        LEFT JOIN user_traits_resolved_values trv
          ON trv.user_id = user_groups.user_id
          AND trv.trait_name = '#{escape(display_trait)}'
          AND trv.last_value IS NOT NULL
      ].squish

      query(%[
        SELECT
          #{trait_scope === 'user' ? user_select : group_select},
          user_groups.group_id id,
          AVG(score) AS score,
          AVG(score_yesterday) AS score_yesterday,
          AVG(score_last_period) AS score_last_period,
          AVG(score) - AVG(score_last_period) AS score_change
        FROM user_groups
        INNER JOIN (
          SELECT
            user_id,
            SUM(IF(days_ago < ?, score, 0)) AS raw_score_today,
            1 - EXP(SUM(IF(days_ago < ?, score, 0))
                    * (SELECT -lambda FROM score_parameters
                       WHERE duration = ?
                       AND profile_id = ?))
              AS score,
            1 - EXP(SUM(IF(days_ago BETWEEN 1 AND ?, score, 0))
                    * (SELECT -lambda FROM score_parameters
                       WHERE duration = ?
                       AND profile_id = ?))
              AS score_yesterday,
            1 - EXP(SUM(IF(days_ago BETWEEN ? AND (? * 2 - 1), score, 0))
                    * (SELECT -lambda FROM score_parameters
                       WHERE duration = ?
                       AND profile_id = ?))
              AS score_last_period
          FROM user_event_profile_scores
          WHERE days_ago < ? * 2 AND profile_id = ?
          GROUP BY user_id
          HAVING raw_score_today > 0
        ) user_scores USING (user_id)
        #{trait_scope === 'user' ? user_join : group_join}
        WHERE user_groups.user_id NOT IN (SELECT user_id FROM user_blacklist)
          AND user_groups.group_id NOT IN (SELECT group_blacklist.group_id FROM group_blacklist)
        GROUP BY user_groups.group_id
        ORDER BY score #{order}
        LIMIT ?
        OFFSET ?
      ].squish, lookback, lookback, lookback, profile_id, lookback, lookback, profile_id,
        lookback, lookback, lookback, profile_id, lookback, profile_id, limit, offset).to_a
    end
  end
end
