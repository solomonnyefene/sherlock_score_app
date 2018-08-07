module ReportingDB
  # Methods in the ActiveUsers module pertain to querying information about
  # active users, and so the methods here are grouped by domain primarily for
  # organizational purposes rather than with an eye toward re-use or toward
  # defining some interface.  They also rely on the methods defined in
  # ReportingDB::Connection: #query/2, #execute/2, #escape/1, #transaction/1
  module ActiveUsersQueries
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
        ", SUM(CASE WHEN ues.event_id = #{id} THEN ues.event_count ELSE 0 END) AS `#{escape(name)}`"
      end

      query(%[
        SELECT scores.user_id AS id, utrv.last_value AS email, scores.*
        FROM (
          SELECT
            ues.user_id,
            score_today as score,
            score_yesterday,
            score_#{lookback}d_ago as score_last_period,
            (score_today - score_#{lookback}d_ago) as score_change
            #{cases.join(' ')}
          FROM current_user_score_events_#{lookback}d AS ues
            JOIN current_user_score_trends_#{lookback}d USING (user_id, profile_id)
          WHERE ues.profile_id = ? AND event_id IN (SELECT event_id FROM event_weights WHERE profile_id = ?)
          GROUP BY ues.user_id, ues.profile_id
        ) AS scores
        JOIN user_traits_resolved_values utrv
          ON utrv.user_id = scores.user_id
          AND utrv.trait_name = 'email'
        ORDER BY `#{escape(by)}` #{order}, email DESC
        LIMIT ?
        OFFSET ?
      ].squish, profile_id, profile_id, limit, offset).to_a
    end

    # Returns the email, score, and created_at of each weighted event for
    # all active users
    #
    # ```
    # > connection = ReportingDB::Connection.new('score_data')
    # > connection.active_users_tenure(lookback: 7)
    # => [
    #      {
    #        "id" => 41046455,
    #        "email" => "shantaperera87@gmail.com",
    #        "score" => 100.0,
    #        "created_at" => 1324361821000
    #      },
    #      ...
    #    ]
    # ```
    def active_users_tenure(lookback: 7, limit: 50, offset: 0)
      cases = weighted_event_map.map do |id, name|
        ", SUM(CASE WHEN ues.event_id = #{id} THEN ues.event_count ELSE 0 END) AS `#{escape(name)}`"
      end

      query(%[
        SELECT scores.user_id AS id, utrv.last_value AS email, scores.score, users.created_at
        FROM (
          SELECT
            ues.user_id,
            score
            #{cases.join(' ')}
          FROM current_user_score_events_#{lookback}d AS ues
            JOIN current_user_scores_#{lookback}d USING (user_id)
          GROUP BY ues.user_id
        ) AS scores
        JOIN user_traits_resolved_values utrv
          ON utrv.user_id = scores.user_id
          AND utrv.trait_name = 'email'
        JOIN users
          ON users.id = scores.user_id
        ORDER BY users.created_at
        LIMIT ?
        OFFSET ?
      ].squish, limit, offset).to_a
    end

    # Returns the id, email, username, email, today's score, yday's score of each
    # active user.
    #
    # ```
    # > connection = ReportingDB::Connection.new('score_data')
    # > connection.active_users_with_history(lookback: 7, limit: 123, segment: 3)
    # => [
    #      {
    #        "id" => 41046455,
    #        "email" => "shantaperera87@gmail.com",
    #        "old_score" => 97.0,
    #        "new_score" => 100.0
    #      },
    #      ...
    #    ]
    # ```
    def active_users_trends(lookback: 7, limit: 50, offset: 0, segment: nil)
      where = segment && "WHERE segment = #{segment}"

      query(%[
        SELECT
          trends.user_id as id,
          trends.segment as segment,
          trends.score_yesterday as old_score,
          trends.score_today as new_score,
          CASE
            WHEN utrv.trait_name = 'email' THEN utrv.last_value
          END as email,
          CASE
            WHEN utrv.trait_name = 'username' THEN utrv.last_value
          END as username,
          CASE
            WHEN utrv.trait_name = 'name' THEN utrv.last_value
          END as name
        FROM (
          SELECT
            *,
            CEIL(score_today * 4) as segment
          FROM current_user_score_trends_#{lookback}d
          WHERE ROUND(score_today * 100, 1) != ROUND(score_yesterday * 100, 1)
        ) trends
        JOIN user_traits_resolved_values utrv
          ON utrv.user_id = trends.user_id
            AND utrv.trait_name IN ('email', 'username', 'name')
        #{where}
        ORDER BY new_score DESC
        LIMIT ? OFFSET ?;
    ].squish, limit, offset).to_a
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
        SELECT COUNT(DISTINCT(user_id))
        FROM current_user_scores_#{lookback}d
        WHERE user_id NOT IN (SELECT user_id FROM user_blacklist)
          AND profile_id = ?
      ].squish, profile_id).first.values.first
    end

    # Counts the total number of active users between some score (min, max)
    #
    # ```
    # > connection = ReportingDB::Connection.new('score_data')
    # > connection.count_active_users_between(
    #     score_min: 0.01,
    #     score_max: 0.5,
    #     lookback: 7
    #   )
    # => 596
    # ```
    def count_active_users_between(score_min:, score_max:, lookback: 7)
      query(%[
        SELECT COUNT(DISTINCT(user_id))
        FROM current_user_scores_#{lookback}d
        WHERE score > ? AND score <= ?
        AND user_id NOT IN (SELECT user_id FROM user_blacklist)
      ].squish, score_min, score_max).first.values.first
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
          score_table.user_id as id,
          utrvs.last_value as email,
          score_table.score_today as score,
          score_table.score_yesterday as score_yesterday,
          score_table.score_#{lookback}d_ago as score_last_period,
          (score_table.score_today - score_table.score_#{lookback}d_ago) as score_change
        FROM current_user_score_trends_#{lookback}d AS score_table
          JOIN user_traits_resolved_values AS utrvs
          ON utrvs.user_id = score_table.user_id
          AND utrvs.trait_id = (
            SELECT id FROM traits WHERE name = 'email' AND scope = 'user'
          )
        WHERE score_table.user_id NOT IN (SELECT user_id FROM user_blacklist)
        AND score_table.profile_id = ?
        ORDER BY score #{order}
        LIMIT ?
        OFFSET ?
      ].squish, profile_id, limit, offset).to_a
    end

    def top_accounts(profile_id, limit: 10, offset: 0, order: 'DESC', lookback: 7)
      query(%[
        SELECT
          score_table.group_id AS id,
          score_table.score AS average_score
        FROM current_group_scores_#{lookback}d AS score_table
      ].squish, profile_id, limit, offset).to_a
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
          ec.user_id AS id,
          ec.count as count,
          utrv.last_value AS email,
          score_today as score,
          score_yesterday,
          score_#{lookback}d_ago as score_last_period,
          (score_today - score_#{lookback}d_ago) as score_change
        FROM (
          SELECT
            user_id,
            SUM(count) as count
          FROM user_event_counts
          WHERE event_id = ?
            AND days_ago < ?
            AND user_id IN (
              SELECT user_id
              FROM profile_users
              WHERE profile_id = ?
                AND user_id NOT IN (SELECT user_id FROM user_blacklist)
            )
          GROUP BY user_id
        ) ec
        JOIN current_user_score_trends_#{lookback}d USING (user_id)
        JOIN user_traits_resolved_values utrv
          ON utrv.user_id = ec.user_id
            AND utrv.trait_name = 'email'
        WHERE profile_id = ?
        ORDER BY count DESC
        LIMIT ?;
      ].squish, event_id, lookback, profile_id, profile_id, limit)
    end

    # Returns a list of user IDs and emails for users with emails approximating
    # the given email
    #
    # ```
    # > connection = ReportingDB::Connection.new('score_data')
    # > connection.active_users_tenure(lookback: 7)
    # => [
    #      { 'id' => 123, 'email' => 'bob@example.com' },
    #      ...
    #    ]
    # ```
    def search_globally_for(email, profile_id, lookback: 7, limit: 10, offset: 0)
      query(%[
        SELECT
          user_id as id,
          last_value AS email,
          score_today as score,
          score_yesterday,
          score_#{lookback}d_ago as score_last_period,
          (score_today - score_#{lookback}d_ago) as score_change
        FROM user_traits_resolved_values
        LEFT JOIN current_user_score_trends_#{lookback}d USING (user_id)
        WHERE trait_name = "email"
          AND user_id IN (SELECT user_id FROM profile_users WHERE profile_id = ? AND user_id NOT IN (SELECT user_id FROM user_blacklist))
        AND last_value LIKE CONCAT('%', ? ,'%')
        ORDER BY score DESC
        LIMIT ?
        OFFSET ?
      ].squish, profile_id, escape(email), limit, offset).to_a
    end

    # Returns a list of email, score, and city for all active users
    #
    # ```
    # > connection = ReportingDB::Connection.new('score_data')
    # > connection.active_users_tenure(lookback: 7)
    # => [
    #      {
    #        'email' => 'sebastien.bellotto@digimind.com',
    #        'city' => 'Paris',
    #        'score' => 1.0
    #      },
    #      ...
    #    ]
    # ```
    #
    # TODO: Replace city_trait with signup_trait once that trait becomes available
    # TODO: Can we condense the two JOINs with an OR?
    # def active_users_tenure(limit: 1000, offset: 0, order: 'DESC', lookback: 7)
    #   query(%[
    #     SELECT email_trait.last_value as email, city_trait.last_value as city, score_table.score
    #     FROM current_user_scores_#{lookback}d AS score_table
    #       JOIN user_traits_resolved_values AS email_trait
    #       ON email_trait.user_id = score_table.user_id
    #       AND email_trait.trait_id = (
    #         SELECT id FROM traits WHERE name = 'email'
    #       )
    #       JOIN user_traits_resolved_values AS city_trait
    #       ON city_trait.user_id = score_table.user_id
    #       AND city_trait.trait_id = (
    #         SELECT id FROM traits WHERE name = 'city'
    #       )
    #     ORDER BY score #{order}
    #     LIMIT ?
    #     OFFSET ?
    #   ].squish, limit, offset).to_a
    # end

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
      execute(%[
        SELECT id, name
        FROM events
        WHERE id IN (SELECT event_id FROM event_weights WHERE profile_id = #{escape(profile_id)})
      ].squish, as: :array).to_h
    end

    def active_users_over_time(profile_id, lookback: 7)
      query(%[
        SELECT
          COUNT(DISTINCT user_id) as active_users,
          days_ago
        FROM user_event_counts
        WHERE event_id IN (SELECT event_id from event_weights)
        AND user_id IN (
          SELECT user_id
          FROM profile_users
          WHERE profile_id = ?
          AND user_id NOT IN (SELECT user_id FROM user_blacklist)
        )
        GROUP BY days_ago
        ORDER BY days_ago ASC
        LIMIT #{lookback}
      ].squish, profile_id).to_a
    end

    def user_blacklist
      query(%[
        SELECT user_id
        FROM user_blacklist
      ].squish).to_a
    end

    def blacklist_user(user_id, profile_id)
      query(%[
        INSERT INTO user_blacklist(user_id)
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
      ].squish, user_id).to_a.first
    end
  end
end
