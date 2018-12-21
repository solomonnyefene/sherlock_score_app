module ReportingDB
  # Methods in the ActiveUsers module pertain to querying information about
  # active users, and so the methods here are grouped by domain primarily for
  # organizational purposes rather than with an eye toward re-use or toward
  # defining some interface.  They also rely on the methods defined in
  # ReportingDB::Connection: #query/2, #execute/2, #escape/1, #transaction/1
  module ActiveUsersQueries
    include Snippets

    # Returns the email, score, and occurrence counts of each weighted event for
    # all active users
    #
    # ```
    # > connection = ReportingDB::Connection.new('score_data')
    # > connection.active_users(lookback: 7)
    # => [
    #      {
    #        "id" => 41046455,
    #        "email" => "shantaperera87@gmail.com",
    #        "user_id" => 41046455,
    #        "score" => 100.0,
    #        "ran report" => 0.0,                    # weighted event 1 occurrences
    #        "populations - viewed create" => 0.1e1, # weighted event 2 occurrences
    #        ...
    #      },
    #      ...
    #    ]
    # ```
    def active_users(profile_id, lookback: 7, by: 'score', order: 'DESC', limit: 50, offset: 0)
      cases = weighted_event_map(profile_id).map do |id, name|
        "SUM(IF(event_id = #{escape(id)}, count, 0)) AS `#{escape(name)}`"
      end

      query(%[
        SELECT
          scores.user_id AS id,
          tracking_id,
          utv.last_value AS email,
          user_calculations.*,
          event_counts.*,
          score - score_yesterday AS score_change
        FROM user_calculations
        INNER JOIN (
          SELECT
            user_id,
            #{cases.join(', ')}
          FROM user_event_scores_by_day
          WHERE days_since_epoch >= #{today} - ?
            AND days_since_epoch < #{today}
            AND profile_id = ?
          GROUP BY user_id
        ) AS event_counts USING (user_id)
        INNER JOIN users ON users.id = user_calculations.user_id
        LEFT JOIN user_traits_with_values utv ON users.id = utv.user_id AND trait_name = 'email'
        WHERE users.id NOT IN (#{BLACKLISTED_USERS})
          AND users.id NOT IN (#{BLACKLISTED_GROUP_USERS})
          AND profile_id = ?
        ORDER BY `#{escape(by)}` #{escape(order)}, email DESC
        LIMIT ?
        OFFSET ?
      ], lookback, profile_id, profile_id, limit, offset).to_a
    end

    # Returns a count of the total number of active users
    #
    # ```
    # > connection = ReportingDB::Connection.new('score_data')
    # > connection.count_active_users(lookback: 7)
    # => 767
    # ```
    def count_active_users(profile_id, lookback: 7)
      query(%[
        SELECT COUNT(user_id)
        FROM profile_users
        INNER JOIN (
          SELECT DISTINCT user_id
          FROM user_event_counts_by_day
          INNER JOIN event_weights USING (event_id)
          WHERE profile_id = ?
            AND days_since_epoch >= #{today} - ?
            AND days_since_epoch < #{today}
        ) active_users USING (user_id)
        WHERE profile_id = ?
          AND profile_users.user_id NOT IN (#{BLACKLISTED_USERS})
          AND profile_users.user_id NOT IN (#{BLACKLISTED_GROUP_USERS})
      ], profile_id, lookback, profile_id).first.values.first
    end

    # Returns the email and score for the top active users by score
    #
    # ```
    # > connection = ReportingDB::Connection.new('score_data')
    # > connection.top_active_users(limit: 20, lookback: 7)
    # => [
    #      { "id" => 1, "email" => "sebastien.bellotto@digimind.com", "score" => 1.0 },
    #      ...
    #    ]
    # ```
    def top_active_users(profile_id, limit: 10, offset: 0, order: 'DESC', lookback: 7)
      query(%[
        SELECT
          id,
          tracking_id,
          utv.last_value AS email,
          score,
          score_yesterday,
          score_last_period,
          score - score_yesterday AS score_change
        FROM user_calculations
        INNER JOIN users ON users.id = user_calculations.user_id
        LEFT JOIN user_traits_with_values utv ON users.id = utv.user_id AND trait_name = 'email'
        WHERE users.id NOT IN (#{BLACKLISTED_USERS})
          AND users.id NOT IN (#{BLACKLISTED_GROUP_USERS})
          AND profile_id = ?
        ORDER BY score #{escape(order)}
        LIMIT ?
        OFFSET ?
      ], profile_id, limit, offset).to_a
    end

    # Returns the user id, email, score and event count for
    # the top active users of a specific event.
    #
    # ```
    # > connection = ReportingDB::Connection.new('score_data')
    # > connection.top_active_users_by_event(3371, lookback: 7)
    # => [
    #      {
    #        'id' => 30600847,
    #        'email' => 'gsamson@kissmetrics.com',
    #        'count' => 523,
    #        'score' => 0.8324734234324
    #      },
    #      ...
    #    ]
    # ```
    def top_active_users_by_event(event_id, profile_id:, lookback: 7, limit: 50)
      query(%[
        SELECT
          id,
          tracking_id,
          utv.last_value AS email,
          count,
          score,
          score_yesterday,
          score_last_period,
          score - score_yesterday AS score_change
        FROM user_calculations
        INNER JOIN (
          SELECT
            user_id,
            SUM(IF(event_id = ?, count, 0)) AS count
          FROM user_event_scores_by_day
          WHERE days_since_epoch >= #{today} - ?
            AND days_since_epoch < #{today}
            AND profile_id = ?
          GROUP BY user_id
          HAVING count > 0
        ) event_count USING (user_id)
        INNER JOIN users ON users.id = user_calculations.user_id
        LEFT JOIN user_traits_with_values utv ON users.id = utv.user_id AND trait_name = 'email'
        WHERE users.id NOT IN (#{BLACKLISTED_USERS})
          AND users.id NOT IN (#{BLACKLISTED_GROUP_USERS})
          AND profile_id = ?
        ORDER BY count DESC
        LIMIT ?
      ], event_id, lookback, profile_id, profile_id, limit).to_a
    end

    # Returns a list of user IDs and emails for users with emails approximating
    # the given email
    #
    # ```
    # > connection = ReportingDB::Connection.new('score_data')
    # > connection.search_globally_for
    # => [
    #      { 'id' => 123, 'email' => 'bob@example.com' },
    #      ...
    #    ]
    # ```
    def search_globally_for(email, profile_id, lookback, limit: 5, offset: 0)
      query(%[
        SELECT
          id,
          tracking_id,
          utv.last_value AS email,
          score,
          score_yesterday,
          score_last_period,
          (score - score_yesterday) as score_change
        FROM profile_users
        INNER JOIN users ON users.id = profile_users.user_id
        LEFT JOIN user_calculations USING (user_id, profile_id)
        LEFT JOIN user_traits_with_values utv ON users.id = utv.user_id AND trait_name = 'email'
        WHERE profile_id = ?
          AND (
            tv.value LIKE CONCAT('%', ?, '%') OR
            tracking_id LIKE CONCAT('%', ?, '%')
          )
        ORDER BY score DESC
        LIMIT ?
        OFFSET ?
      ], profile_id, email, email, limit, offset).to_a
    end

    # Returns a mapping of event id to event name for weighted events
    #
    # ```
    # > connection = ReportingDB::Connection.new('score_data')
    # > connection.weighted_event_map
    # => {
    #      3371 => 'ran report',
    #      3592 => 'populations - viewed create',
    #      ...
    #    }
    # ```
    def weighted_event_map(profile_id)
      query(%[
        SELECT id, name
        FROM events
        WHERE id IN (SELECT event_id FROM event_weights WHERE profile_id = #{escape(profile_id)})
      ]).to_a.each_with_object({}) do |row, acc|
        acc[row['id']] = row['name']
      end
    end

    def user_blacklist
      query(%[
        SELECT user_id
        FROM user_blacklist
      ]).to_a
    end

    def blacklist_user(user_id, profile_id)
      query(%[
        INSERT IGNORE INTO user_blacklist(user_id)
        VALUES (?)
      ], user_id).to_a.first
    end

    def whitelist_user(user_id, profile_id)
      query(%[
        DELETE FROM user_blacklist
        WHERE user_id = ?
      ], user_id).to_a.first
    end

    def user_blacklisted?(user_id, profile_id)
      query(%[
        SELECT user_id
        FROM user_blacklist
        WHERE user_id = ?
      ], user_id).to_a.first.present?
    end
  end
end
