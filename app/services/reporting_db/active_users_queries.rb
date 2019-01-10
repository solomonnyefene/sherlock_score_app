module ReportingDB
  module ActiveUsersQueries
    include Snippets

    def count_all_users_within_lookback(lookback: 7)
      # FIXME: should we include users who did events today?
      query(%[
        SELECT COUNT(DISTINCT user_id)
        FROM user_event_counts_by_day
        WHERE days_since_epoch >= #{today} - ?
          AND days_since_epoch < #{today}
      ], lookback).first.values.first
    end

    def top_active_users(profile_id, limit: 10, **_options)
      # FIXME: should we exclude users with raw_score = 0?
      query(%[
        SELECT
          id,
          score,
          score_yesterday,
          score_last_period,
          score_change,
          name.last_value AS name,
          email.last_value AS email,
          users.tracking_id AS tracking_id,
          COALESCE(name.last_value, email.last_value, users.tracking_id, '') AS display_name
        FROM user_calculations
        INNER JOIN users ON users.id = user_calculations.user_id
        LEFT JOIN user_traits_with_values name ON users.id = name.user_id AND name.trait_name = 'name'
        LEFT JOIN user_traits_with_values email ON users.id = email.user_id AND email.trait_name = 'email'
        WHERE users.id NOT IN (#{BLACKLISTED_USERS})
          AND users.id NOT IN (#{BLACKLISTED_GROUP_USERS})
          AND profile_id = ?
        ORDER BY score DESC, id
        LIMIT ?
      ], profile_id, limit).to_a
    end

    def top_active_users_by_event(event_id, profile_id:, lookback: 7, limit: 50)
      # FIXME: today should not be included if lookback > 0

      query(%[
        SELECT
          id,
          CAST(count AS UNSIGNED) AS count,
          score,
          score_yesterday,
          score_last_period,
          score_change,
          name.last_value AS name,
          email.last_value AS email,
          users.tracking_id AS tracking_id,
          COALESCE(name.last_value, email.last_value, users.tracking_id, '') AS display_name
        FROM profile_users
        INNER JOIN users ON users.id = profile_users.user_id
        INNER JOIN (
          SELECT
            user_id,
            SUM(count) AS count
          FROM user_event_counts_by_day
          WHERE event_id = ?
            AND days_since_epoch >= #{today} - ?
          GROUP BY user_id
        ) event_counts USING (user_id)
        LEFT JOIN user_calculations USING (user_id, profile_id)
        LEFT JOIN user_traits_with_values name ON users.id = name.user_id AND name.trait_name = 'name'
        LEFT JOIN user_traits_with_values email ON users.id = email.user_id AND email.trait_name = 'email'
        WHERE users.id NOT IN (#{BLACKLISTED_USERS})
          AND users.id NOT IN (#{BLACKLISTED_GROUP_USERS})
          AND profile_id = ?
        ORDER BY count DESC, id
        LIMIT ?
      ], event_id, lookback, profile_id, limit).to_a
    end

    def search_globally_for(email, profile_id, limit: 5, **_options)
      query(%[
        SELECT
          id,
          tracking_id,
          utv.last_value AS email,
          score,
          score_yesterday,
          score_last_period,
          score_change
        FROM profile_users
        INNER JOIN users ON users.id = profile_users.user_id
        LEFT JOIN user_calculations USING (user_id, profile_id)
        LEFT JOIN user_traits_with_values utv ON users.id = utv.user_id AND trait_name = 'email'
        WHERE profile_id = ?
          AND (
            utv.last_value LIKE CONCAT('%', ?, '%') OR
            tracking_id LIKE CONCAT('%', ?, '%')
          )
        ORDER BY score DESC, id
        LIMIT ?
      ], profile_id, email, email, limit).to_a
    end

    def weighted_event_map(profile_id)
      query(%[
        SELECT id, name
        FROM events
        WHERE id IN (SELECT event_id FROM event_weights WHERE profile_id = #{escape(profile_id)})
      ]).each_with_object({}) do |row, acc|
        acc[row['id']] = row['name']
      end
    end

    def user_blacklist
      query('SELECT user_id FROM user_blacklist').to_a
    end

    def blacklist_user(user_id)
      query('INSERT IGNORE INTO user_blacklist(user_id) VALUES (?)', user_id)
    end

    def whitelist_user(user_id)
      query('DELETE FROM user_blacklist WHERE user_id = ?', user_id)
    end

    def user_blacklisted?(user_id)
      query('SELECT user_id FROM user_blacklist WHERE user_id = ?', user_id).any?
    end
  end
end
