module ReportingDB
  module IntegrationWorkerQueries
    def joined_subjects(segment_id:, profile_id:, lookback: 7)
      query(%[
        SELECT
          users.user_id as id,
          c.last_value as customer_id,
          e.last_value as email,
          ROUND(score * 100, 1) AS score
        FROM segment_users_joined users
        LEFT JOIN current_user_scores_#{lookback}d USING (user_id, profile_id)
        LEFT JOIN user_traits_resolved_values c
          ON c.user_id = users.user_id
          AND c.trait_name = 'customer_id'
        LEFT JOIN user_traits_resolved_values e
          ON e.user_id = users.user_id
          AND e.trait_name = 'email'
        WHERE segment_id = ? AND profile_id = ?;
      ].squish, segment_id, profile_id).to_a
    end

    def dropped_subjects(segment_id:, profile_id:, lookback: 7)
      query(%[
        SELECT
          users.user_id as id,
          c.last_value as customer_id,
          e.last_value as email,
          ROUND(score * 100, 1) AS score
        FROM segment_users_dropped users
        LEFT JOIN current_user_scores_#{lookback}d USING (user_id, profile_id)
        LEFT JOIN user_traits_resolved_values c
          ON c.user_id = users.user_id
          AND c.trait_name = 'customer_id'
        LEFT JOIN user_traits_resolved_values e
          ON e.user_id = users.user_id
          AND e.trait_name = 'email'
          WHERE segment_id = ? AND profile_id = ?;
      ].squish, segment_id, profile_id).to_a
    end

    def all_users(profile_id:, lookback: 7)
      query(%[
        SELECT
          users.user_id as id,
          segments,
          c.last_value as customer_id,
          e.last_value as email,
          ROUND(score * 100, 1) AS score
        FROM users_segments users
        LEFT JOIN current_user_scores_#{lookback}d USING (user_id, profile_id)
        LEFT JOIN user_traits_resolved_values c
          ON c.user_id = users.user_id
          AND c.trait_name = 'customer_id'
        LEFT JOIN user_traits_resolved_values e
          ON e.user_id = users.user_id
          AND e.trait_name = 'email'
        WHERE profile_id = ?;
      ].squish, profile_id).to_a
    end

    def all_groups(profile_id:, lookback: 7)
      query(%[
        SELECT
        groups.group_id as id,
          segments,
          tracking_id,
          n.last_value as name,
          ROUND(score_today * 100, 1) AS score
        FROM groups_segments groups
        LEFT JOIN current_group_score_trends_#{lookback}d USING (group_id, profile_id)
        LEFT JOIN groups g ON g.id = groups.group_id
        LEFT JOIN group_traits_resolved_values n
          ON n.group_id = groups.group_id
          AND n.trait_name = 'name'
        WHERE profile_id = ?;
      ].squish, profile_id).to_a
    end
  end
  end
end
