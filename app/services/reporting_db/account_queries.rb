module ReportingDB
  module AccountQueries
    include Snippets

    def top_accounts(profile_id, display_trait:, trait_scope:, limit: 10, **_options)
      # FIXME: should scores be coerced to zero?
      # FIXME: should change be AVG(score_change)?
      query(%[
        SELECT
          user_groups.group_id AS id,
          MIN(#{trait_scope}_name.last_value) AS name,
          AVG(IF(score > 0, score, NULL)) AS score,
          AVG(IF(score_yesterday > 0, score_yesterday, NULL)) AS score_yesterday,
          AVG(IF(score_last_period > 0, score_last_period, NULL)) AS score_last_period,
          IFNULL(AVG(IF(score > 0, score, NULL)), 0) - IFNULL(AVG(IF(score_yesterday > 0, score_yesterday, NULL)), 0) AS score_change
        FROM user_groups
        INNER JOIN user_calculations ON user_groups.user_id = user_calculations.user_id AND profile_id = ?
        LEFT JOIN user_traits_with_values user_name
          ON user_name.user_id = user_groups.user_id
          AND user_name.trait_name = ?
        LEFT JOIN group_traits_with_values group_name
          ON group_name.group_id = user_groups.group_id
          AND group_name.trait_name = ?
        WHERE user_groups.user_id NOT IN (#{BLACKLISTED_USERS})
          AND user_groups.group_id NOT IN (#{BLACKLISTED_GROUPS})
        GROUP BY user_groups.group_id
        ORDER BY score DESC, user_groups.group_id
        LIMIT ?
      ], profile_id, display_trait, display_trait, limit).to_a
    end

    def score_over_time_for_account(profile_id, group_id, lookback: 7)
      # FIXME: check for off-by-one error
      # FIXME: test me!
      query(%[
        SELECT
          #{today} - days_since_epoch - 1 AS days_ago,
          AVG(score) AS avg_score,
          SUM(score) AS total_score
        FROM user_groups
        INNER JOIN user_calculations_over_time USING (user_id)
        WHERE profile_id = ?
          AND group_id = ?
          AND user_id NOT IN (#{BLACKLISTED_USERS})
        GROUP BY days_ago
        ORDER BY days_ago
      ], profile_id, group_id).to_a
    end
  end
end
