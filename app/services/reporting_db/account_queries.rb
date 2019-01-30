module ReportingDB
  module AccountQueries
    include Snippets

    def top_accounts(profile_id, display_trait:, trait_scope:, limit: 10, **_options)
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
  end
end
