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
        LEFT JOIN user_traits_with_values c
          ON c.user_id = users.user_id
          AND c.trait_name = 'customer_id'
        LEFT JOIN user_traits_with_values e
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
        LEFT JOIN user_traits_with_values c
          ON c.user_id = users.user_id
          AND c.trait_name = 'customer_id'
        LEFT JOIN user_traits_with_values e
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
        LEFT JOIN user_traits_with_values c
          ON c.user_id = users.user_id
          AND c.trait_name = 'customer_id'
        LEFT JOIN user_traits_with_values e
          ON e.user_id = users.user_id
          AND e.trait_name = 'email'
        WHERE profile_id = ?;
      ].squish, profile_id).to_a
    end
  end
end
