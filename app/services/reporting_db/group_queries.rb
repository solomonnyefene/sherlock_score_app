module ReportingDB
  module GroupQueries
    # Returns the name, score, and names for all accounts.
    #
    # ```
    # > connection = ReportingDB::Connection.new('score_data')
    # > connection.groups(lookback: 7)
    # => [
    #      {
    #        "id" => 41046455,
    #        "name" => "Space Pencil",
    #        "created_at" => 1234567,
    #        "score" => 1.0,
    #        "score_7d_ago" => .550,
    #        "active_users" => 4,
    #        "total_users" => 8,
    #        "active_user_percentage" => .500
    #        ...
    #      },
    #      ...
    #    ]
    # ```
    # TODO Change the trait_name value to use the global setting.
    def groups(display_trait:, trait_scope:, lookback: 7, by: 'score', order:'DESC', limit: 50, offset: 0)
      group_select = "trv.last_value as name"
      group_join = %[
        LEFT JOIN group_traits_resolved_values trv
          ON trv.group_id = scores.group_id
          AND trv.trait_name = '#{ escape(display_trait) }'
      ].squish

      user_select = "MIN(trv.last_value) as name"
      user_join = %[
        LEFT JOIN user_groups ug USING (group_id)
        LEFT JOIN user_traits_resolved_values trv
          ON trv.user_id = ug.user_id
          AND trv.trait_name = '#{ escape(display_trait) }'
          AND trv.last_value IS NOT NULL
        GROUP BY 1
      ].squish

      query(%[
        SELECT
          scores.group_id as id,
          scores.score_today as score,
          scores.score_#{lookback}d_ago,
          scores.active_users,
          scores.total_users,
          (scores.active_users / scores.total_users) as active_user_percentage,
          (
            SELECT last_value
            FROM user_groups u
            LEFT JOIN user_traits_resolved_values t
              ON t.user_id = u.user_id
              AND trait_name = 'customer_id'
            WHERE group_id = scores.group_id
            ORDER BY joined_at DESC
            LIMIT 1
          ) as most_recent_customer_id,
          g.created_at as created_at,
          g.tracking_id as tracking_id,
          #{ trait_scope === 'user' ? user_select : group_select }
        FROM current_group_score_trends_#{lookback}d as scores
        LEFT JOIN groups g ON g.id = scores.group_id
        #{ trait_scope === 'user' ? user_join : group_join }
        WHERE scores.group_id NOT IN (SELECT group_id FROM group_blacklist)
        ORDER BY #{escape(by)} #{order}, name DESC
        LIMIT ?
        OFFSET ?
      ].squish, limit, offset).to_a
    end

    def count_groups
      query(%[
        SELECT COUNT(id)
        FROM groups
      ].squish).first.values.first
    end

    def top_groups_by_event(event_id, profile_id, lookback: 7, limit: 20)
      query(%[
        SELECT
          g.id as id,
          profile_id,
          gtrv.last_value as name,
          SUM(uec.count) as count,
          t.score_today as score,
          t.score_#{lookback}d_ago as score_last_period
        FROM groups g
        JOIN user_groups ug
          ON ug.group_id = g.id AND ug.user_id NOT IN (SELECT group_id FROM group_blacklist)
        JOIN user_event_counts uec
          ON uec.user_id = ug.user_id
          AND uec.event_id = ?
          AND days_ago < ?
        JOIN current_group_score_trends_#{lookback}d t
          ON t.group_id = g.id
        JOIN group_traits_resolved_values gtrv
          ON gtrv.group_id = g.id
          AND gtrv.trait_name = 'name'
        WHERE id NOT IN (SELECT group_id FROM group_blacklist)
          AND profile_id = ?
        GROUP BY g.id, profile_id,  gtrv.last_value
        ORDER BY count DESC
        LIMIT ?
      ].squish, event_id, lookback, profile_id, limit)
    end

    def user_event_breakdown_for_group(group_id, profile_id, lookback: 7, by: 'score', order:'DESC', limit: 50, offset: 0)
      cases = weighted_event_map.map do |id, name|
        ", SUM(CASE WHEN user_events.event_id = #{id} THEN user_events.event_count ELSE 0 END) AS `#{escape(name)}`"
      end

      query(%[
        SELECT
          event_counts.user_id as id,
          event_counts.*,
          utrv.last_value as email,
          cust.score_today as score,
          cust.score_yesterday as score_yesterday,
          cust.score_#{lookback}d_ago as score_last_period,
          (cust.score_today - cust.score_#{lookback}d_ago) as score_change
        FROM (
          SELECT
            user_id
            #{cases.join(' ')}
          FROM current_user_score_events_#{lookback}d AS user_events
          WHERE user_events.user_id IN (SELECT user_id FROM user_groups WHERE group_id = ?)
            AND user_events.user_id IN (SELECT user_id FROM profile_users WHERE profile_id = ? AND user_id NOT IN (SELECT user_id FROM user_blacklist WHERE profile_id = ?))
          GROUP BY user_events.user_id
        ) as event_counts
        LEFT JOIN user_traits_resolved_values utrv
          ON utrv.user_id = event_counts.user_id
            AND utrv.trait_name = 'email'
        LEFT JOIN current_user_score_trends_#{lookback}d cust
          ON cust.user_id = event_counts.user_id
        ORDER BY `#{escape(by)}` #{order}, email DESC
        LIMIT ?
        OFFSET ?
      ].squish, group_id, profile_id, profile_id, limit, offset)
    end

    def count_active_users_for_group(group_id, profile_id, lookback: 7)
      query(%[
        SELECT COUNT(DISTINCT user_id)
        FROM user_groups
        RIGHT JOIN current_user_scores_#{lookback}d USING (user_id)
        WHERE group_id = ?
        AND user_id IN (
          SELECT user_id
          FROM profile_users
          WHERE user_id NOT IN (SELECT user_id FROM user_blacklist WHERE profile_id = ?)
          AND profile_id = ?
        )
      ].squish, group_id, profile_id, profile_id).first.values.first
    end

    def count_total_users_for_group(group_id, profile_id)
      query(%[
        SELECT COUNT(DISTINCT user_id)
        FROM user_groups
        WHERE group_id = ?
        AND user_id IN (
          SELECT user_id
          FROM profile_users
          WHERE user_id NOT IN (SELECT user_id FROM user_blacklist WHERE profile_id = ?)
          AND profile_id = ?
        )
      ].squish, group_id, profile_id, profile_id).first.values.first
    end

    def traits_for_group(group_id)
      query(%[
        SELECT
          trait_name as name,
          last_value as lastValue
        FROM group_traits_resolved_values
        WHERE group_id = ?;
      ].squish, group_id).to_a
    end

    def trait_for_all_groups(trait_name)
      query(%[
        SELECT
          group_id,
          last_value as value
        FROM group_traits_resolved_values
        WHERE trait_name = ?;
      ].squish, trait_name).to_a
    end

    def score_trend_for_group(group_id, profile_id, lookback: 7)
      query(%[
        SELECT *,
          group_id as id,
          score_today as score
        FROM current_group_score_trends_#{lookback}d
        WHERE group_id = ? AND profile_id = ?;
      ].squish, group_id, profile_id).to_a.first
    end

    def group_blacklist
      query(%[
        SELECT group_id, profile_id
        FROM group_blacklist
      ].squish).to_a
    end

    def blacklist_group(group_id, profile_id)
      query(%[
        INSERT INTO group_blacklist(group_id, profile_id)
        VALUES (?, ?)
      ].squish, group_id, profile_id).to_a.first
    end

    def whitelist_group(group_id, profile_id)
      query(%[
        DELETE FROM group_blacklist
        WHERE group_id = ? AND profile_id = ?
      ].squish, group_id, profile_id).to_a.first
    end

    def group_blacklisted?(group_id, profile_id)
      query(%[
        SELECT group_id, profile_id
        FROM group_blacklist
        WHERE group_id = ? AND profile_id = ?
      ].squish, group_id, profile_id).to_a.first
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
    def weighted_event_map
      execute(%[
        SELECT id, name
        FROM events
        WHERE id IN (SELECT event_id FROM event_weights)
      ].squish, as: :array).to_h
    end
  end
end
