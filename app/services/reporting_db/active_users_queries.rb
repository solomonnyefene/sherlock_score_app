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
        ", SUM(IF(event_id = #{id} AND days_ago < #{escape(lookback)}, count, 0)) AS `#{escape(name)}`"
      end

      query(%[
        SELECT
          scores.user_id AS id,
          tv.value AS email,
          scores.*,
          score - score_last_period AS score_change
        FROM (
          SELECT
            user_id,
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
            1 - EXP(SUM(IF(days_ago >= ? AND days_ago < ? * 2, score, 0))
                    * (SELECT -lambda FROM score_parameters
                       WHERE duration = ?
                       AND profile_id = ?))
              AS score_last_period
            #{cases.join(' ')}
          FROM user_event_profile_scores
          WHERE days_ago < ? * 2 AND profile_id = ?
          GROUP BY user_id
        ) AS scores
        INNER JOIN user_trait_values utv
          ON utv.user_id = scores.user_id AND utv.trait_id = (SELECT id FROM traits WHERE name = 'email')
        INNER JOIN trait_values tv ON tv.id = last_value_id
        WHERE scores.user_id NOT IN (SELECT user_id FROM user_blacklist)
        ORDER BY `#{escape(by)}` #{escape(order)}, email DESC
        LIMIT ?
        OFFSET ?
      ].squish, lookback, lookback, profile_id, lookback, lookback, profile_id, lookback, lookback, lookback,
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
          FROM user_event_counts
          INNER JOIN event_weights
            ON user_event_counts.event_id = event_weights.event_id AND profile_id = ?
          WHERE days_ago < ?
        ) active_users USING (user_id)
        WHERE profile_id = ?
          AND profile_users.user_id NOT IN (SELECT user_id FROM user_blacklist)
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
          utrvs.last_value as email,
          score,
          score_yesterday,
          score_last_period,
          (score - score_last_period) AS score_change
        FROM (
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
        ) AS score_table
        JOIN user_traits_resolved_values AS utrvs
          ON utrvs.user_id = score_table.user_id
          AND utrvs.trait_id = (
            SELECT id FROM traits WHERE name = 'email' AND scope = 'user'
          )
        WHERE score_table.user_id NOT IN (SELECT user_id FROM user_blacklist)
        ORDER BY score #{order}
        LIMIT ?
        OFFSET ?
      ].squish, lookback, lookback, lookback, profile_id, lookback, lookback,
        profile_id, lookback, lookback, lookback, profile_id, lookback, profile_id, limit, offset).to_a
    end

    def top_accounts(profile_id, display_trait:, trait_scope:, limit: 10, offset: 0, order: 'DESC', lookback: 7)
      group_select = "trv.last_value AS name"
      group_join = %[
        LEFT JOIN group_traits_resolved_values trv
          ON trv.group_id = g.id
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
          #{ trait_scope === 'user' ? user_select : group_select },
          group_id id,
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
        #{ trait_scope === 'user' ? user_join : group_join }
        WHERE user_groups.user_id NOT IN (SELECT user_id FROM user_blacklist)
          AND user_groups.group_id NOT IN (SELECT group_id FROM group_blacklist)
        GROUP BY group_id
        ORDER BY score #{order}
        LIMIT ?
        OFFSET ?
      ].squish, lookback, lookback, lookback, profile_id, lookback, lookback, profile_id,
        lookback, lookback, lookback, profile_id, lookback, profile_id, limit, offset).to_a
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
          last_value AS email,
          score,
          score_yesterday,
          score_last_period,
          (score - score_last_period) as score_change
        FROM profile_users
        INNER JOIN user_traits_resolved_values utrv
          ON profile_users.user_id = utrv.user_id AND utrv.trait_name = "email"
        LEFT JOIN (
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
        ) user_scores ON user_scores.user_id = profile_users.user_id
        WHERE profile_id = ?
          AND last_value LIKE CONCAT('%', ?, '%')
          AND profile_users.user_id NOT IN (SELECT user_id FROM user_blacklist)
        ORDER BY score DESC
        LIMIT ?
        OFFSET ?
      ].squish, lookback, lookback, lookback, profile_id, lookback, lookback, profile_id, lookback,
        lookback, lookback, profile_id, lookback, profile_id, profile_id, email, limit, offset).to_a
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
      execute(%[
        SELECT id, name
        FROM events
        WHERE id IN (SELECT event_id FROM event_weights WHERE profile_id = #{escape(profile_id)})
      ].squish, as: :array).to_h
    end

    def active_users_over_time(profile_id, lookback: 7)
      query(%[
        SELECT
          COUNT(DISTINCT user_id) active_users,
          days_ago
        FROM profile_users
        INNER JOIN user_event_counts USING (user_id)
        INNER JOIN event_weights USING (profile_id)
        WHERE user_event_counts.event_id = event_weights.event_id
          AND user_id NOT IN (SELECT user_id FROM user_blacklist)
          AND profile_id = ?
          AND days_ago < ?
        GROUP BY days_ago
        ORDER BY days_ago ASC
      ].squish, profile_id, lookback).to_a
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
      ].squish, user_id).to_a.first
    end
  end
end
