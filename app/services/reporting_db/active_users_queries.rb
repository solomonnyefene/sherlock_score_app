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
        ", SUM(IF(event_id = #{escape(id)} AND days_since_epoch >= #{today} - #{escape(lookback)}, count, 0)) AS `#{escape(name)}`"
      end

      query(%[
        SELECT
          scores.user_id AS id,
          tracking_id,
          tv.value AS email,
          scores.*,
          score - score_yesterday AS score_change
        FROM (
          SELECT
            user_id,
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
            #{cases.join(' ')}
          FROM user_event_scores_by_day
          WHERE days_since_epoch >= #{today} - ? * 2
            AND days_since_epoch < #{today}
            AND profile_id = ?
          GROUP BY user_id
        ) AS scores
        INNER JOIN users ON users.id = scores.user_id
        LEFT JOIN user_trait_values utv
           ON utv.user_id = scores.user_id
          AND utv.trait_id = (SELECT id FROM user_traits WHERE name = 'email')
        LEFT JOIN trait_values tv ON tv.id = last_value_id
        WHERE scores.user_id NOT IN (#{BLACKLISTED_USERS})
          AND scores.user_id NOT IN (#{BLACKLISTED_GROUP_USERS})
        ORDER BY `#{escape(by)}` #{escape(order)}, email DESC
        LIMIT ?
        OFFSET ?
      ].squish, lookback, lookback, profile_id, lookback, lookback, profile_id, lookback, lookback,
        profile_id, lookback, profile_id, limit, offset).to_a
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
      ].squish, profile_id, lookback, profile_id).first.values.first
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
          score_table.user_id AS id,
          tracking_id,
          tv.value as email,
          score,
          score_yesterday,
          score_last_period,
          (score - score_yesterday) AS score_change
        FROM (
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
        ) AS score_table
        INNER JOIN users ON users.id = score_table.user_id
        LEFT JOIN user_trait_values utv
           ON utv.user_id = score_table.user_id
          AND utv.trait_id = (SELECT id FROM user_traits WHERE name = 'email')
        LEFT JOIN trait_values tv ON tv.id = last_value_id
        WHERE score_table.user_id NOT IN (#{BLACKLISTED_USERS})
          AND score_table.user_id NOT IN (#{BLACKLISTED_GROUP_USERS})
        ORDER BY score #{escape(order)}
        LIMIT ?
        OFFSET ?
      ].squish, lookback, lookback, lookback, profile_id, lookback, lookback,
        profile_id, lookback, lookback, profile_id, lookback, profile_id, limit, offset).to_a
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
          score_table.user_id AS id,
          tracking_id,
          tv.value as email,
          event_count AS count,
          score,
          score_yesterday,
          score_last_period,
          (score - score_yesterday) AS score_change
        FROM (
          SELECT
            profile_users.user_id,
            SUM(IF(user_event_counts_by_day.event_id = ? AND
                   days_since_epoch >= #{today} - ?, count, 0)) AS event_count,
            1 - EXP(SUM(IF(days_since_epoch >= #{today} - ?, count * weight, 0))
                    * (SELECT -lambda FROM score_parameters
                       WHERE duration = ?
                       AND profile_id = ?))
              AS score,
            1 - EXP(SUM(IF(days_since_epoch >= #{today - 1} - ? AND
                           days_since_epoch < #{today - 1}, count * weight, 0))
                    * (SELECT -lambda FROM score_parameters
                       WHERE duration = ?
                       AND profile_id = ?))
              AS score_yesterday,
            1 - EXP(SUM(IF(days_since_epoch < #{today} - ?, count * weight, 0))
                    * (SELECT -lambda FROM score_parameters
                       WHERE duration = ?
                       AND profile_id = ?))
              AS score_last_period
          FROM profile_users
          INNER JOIN user_event_counts_by_day USING (user_id)
          LEFT JOIN event_weights
            ON profile_users.profile_id = event_weights.profile_id
            AND user_event_counts_by_day.event_id = event_weights.event_id
          WHERE days_since_epoch >= #{today} - ? * 2
            AND days_since_epoch < #{today}
            AND profile_users.profile_id = ?
          GROUP BY profile_users.user_id
          HAVING event_count > 0
        ) AS score_table
        INNER JOIN users ON users.id = score_table.user_id
        LEFT JOIN user_trait_values utv
           ON utv.user_id = score_table.user_id
          AND utv.trait_id = (SELECT id FROM user_traits WHERE name = 'email')
        LEFT JOIN trait_values tv ON tv.id = last_value_id
        WHERE score_table.user_id NOT IN (#{BLACKLISTED_USERS})
          AND score_table.user_id NOT IN (#{BLACKLISTED_GROUP_USERS})
        ORDER BY count DESC
        LIMIT ?
      ].squish, event_id, lookback, lookback, lookback, profile_id, lookback, lookback,
        profile_id, lookback, lookback, profile_id, lookback, profile_id, limit).to_a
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
    def search_globally_for(email, profile_id, lookback: 7, limit: 10, offset: 0)
      query(%[
        SELECT
          profile_users.user_id AS id,
          tracking_id,
          tv.value AS email,
          score,
          score_yesterday,
          score_last_period,
          (score - score_yesterday) as score_change
        FROM profile_users
        INNER JOIN users ON users.id = profile_users.user_id
        LEFT JOIN user_trait_values utv
           ON utv.user_id = profile_users.user_id
          AND utv.trait_id = (SELECT id FROM user_traits WHERE name = 'email')
        LEFT JOIN trait_values tv ON tv.id = last_value_id
        LEFT JOIN (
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
        ) user_scores ON user_scores.user_id = profile_users.user_id
        WHERE profile_id = ?
          AND (
            tv.value LIKE CONCAT('%', ?, '%') OR
            tracking_id LIKE CONCAT('%', ?, '%')
          )
        ORDER BY score DESC
        LIMIT ?
        OFFSET ?
      ].squish, lookback, lookback, lookback, profile_id, lookback, lookback, profile_id, lookback,
        lookback, profile_id, lookback, profile_id, profile_id, email, email, limit, offset).to_a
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
      ].squish).to_a.each_with_object({}) do |row, acc|
        acc[row['id']] = row['name']
      end
    end

    def user_blacklist
      query(%[
        SELECT user_id
        FROM user_blacklist
      ].squish).to_a
    end

    def blacklist_user(user_id, profile_id)
      query(%[
        INSERT IGNORE INTO user_blacklist(user_id)
        VALUES (?)
      ].squish, user_id).to_a.first
    end

    def whitelist_user(user_id, profile_id)
      query(%[
        DELETE FROM user_blacklist
        WHERE user_id = ?
      ].squish, user_id).to_a.first
    end

    def user_blacklisted?(user_id, profile_id)
      query(%[
        SELECT user_id
        FROM user_blacklist
        WHERE user_id = ?
      ].squish, user_id).to_a.first.present?
    end
  end
end
