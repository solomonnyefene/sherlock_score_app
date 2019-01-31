module ReportingDB
  module SlackbotQueries
    include Snippets

    def search_globally_for(query, profile_id, limit: 5, **_options)
      Query::Factory.new(self).users(
        profile_id: profile_id,
        matches: query,
        respect_blacklist: false,
        include: {
          id: true,
          tracking_id: true,
          score: true,
          score_yesterday: true,
          score_last_period: true,
          score_change: true,
          email: true
        },
        order_by: 'score',
        desc: true,
        limit: limit
      ).all
    end

    def search_globally_for_account(user_query: '', profile_id:, display_trait:, trait_scope:, limit: 10, **_options)
      query(%[
        SELECT id, name, score, score_yesterday, score_last_period, score_change
        FROM (
          SELECT
            user_groups.group_id AS id,
            MIN(#{trait_scope}_name.last_value) AS name,
            AVG(IF(score > 0, score, NULL)) AS score,
            AVG(IF(score_yesterday > 0, score_yesterday, NULL)) AS score_yesterday,
            AVG(IF(score_last_period > 0, score_last_period, NULL)) AS score_last_period,
            IFNULL(AVG(IF(score > 0, score, NULL)), 0) - IFNULL(AVG(IF(score_yesterday > 0, score_yesterday, NULL)), 0) AS score_change
          FROM user_groups
          INNER JOIN user_calculations USING (user_id)
          LEFT JOIN user_traits_with_values user_name
            ON user_name.user_id = user_groups.user_id
           AND user_name.trait_name = ?
          LEFT JOIN group_traits_with_values group_name
            ON group_name.group_id = user_groups.group_id
           AND group_name.trait_name = ?
          WHERE profile_id = ?
            AND raw_score > 0
            AND user_groups.user_id NOT IN (#{BLACKLISTED_USERS})
            AND user_groups.group_id NOT IN (#{BLACKLISTED_GROUPS})
          GROUP BY user_groups.group_id
        ) group_scores
        WHERE LOWER(name) LIKE LOWER(CONCAT('%', ?, '%'))
        LIMIT ?
      ], display_trait, display_trait, profile_id, user_query.downcase, limit).to_a
    end
  end
end
