module ReportingDB
  module GroupQueries
    include Snippets

    def groups(profile_id:, display_trait:, trait_scope:, by: 'score', order:'DESC', limit: 50, offset: 0, segment_id: nil, active_groups: false, group_id: nil, red_hot: nil, ice_cold: nil)
      # FIXME: should this select groups with no users?
      # FIXME: should a group be omitted from results if all its users are blacklisted?

      segment = if segment_id
        %[
          AND groups.id IN (
            SELECT group_id
            FROM segment_current_groups
            WHERE segment_id = #{escape(segment_id)}
              AND profile_id = #{escape(profile_id)}
          )
        ]
      end

      active = active_groups ? ' AND active_users > 0 ' : ''

      groups = if group_id.is_a?(Array)
                 "AND groups.id IN (#{group_id.map { |id| escape(id) }.join(', ')})"
               elsif group_id
                 "AND groups.id = (#{escape(group_id)})"
               else
                 %[
                   AND groups.id NOT IN (#{BLACKLISTED_GROUPS})
                 ]
               end
      
      hot = red_hot ? ' AND score_change > 0.1 ' : ''
      cold = ice_cold ? ' AND score_change < -0.1 ' : ''

      query(%[
        SELECT
          groups.id,
          name,
          score,
          score_yesterday,
          score_last_period,
          score_change,
          total_score,
          total_users,
          active_users,
          active_user_percentage,
          tracking_id,
          segments
        FROM groups
        INNER JOIN (
          SELECT
            user_groups.group_id,
            MIN(#{trait_scope}_name.last_value) AS name,
            IFNULL(AVG(IF(score > 0, score, NULL)), 0) AS score,
            AVG(IF(score_yesterday > 0, score_yesterday, NULL)) AS score_yesterday,
            AVG(IF(score_last_period > 0, score_last_period, NULL)) AS score_last_period,
            IFNULL(AVG(IF(score > 0, score, NULL)), 0) - IFNULL(AVG(IF(score_yesterday > 0, score_yesterday, NULL)), 0) AS score_change,
            IFNULL(SUM(score), 0) AS total_score,
            COUNT(*) AS total_users,
            CAST(SUM(IF(score > 0, 1, 0)) AS UNSIGNED) AS active_users,
            (SUM(IF(score > 0, 1, 0)) / COUNT(*)) AS active_user_percentage
          FROM user_groups
          INNER JOIN users ON user_groups.user_id = users.id
          INNER JOIN groups ON user_groups.group_id = groups.id
          INNER JOIN profile_users p USING (user_id)
          LEFT JOIN user_calculations USING (user_id, profile_id)
          LEFT JOIN user_traits_with_values user_name
            ON user_name.user_id = user_groups.user_id
           AND user_name.trait_name = ?
          LEFT JOIN group_traits_with_values group_name
            ON group_name.group_id = user_groups.group_id
           AND group_name.trait_name = ?
          WHERE profile_id = ?
            AND user_groups.user_id NOT IN (#{BLACKLISTED_USERS})
          GROUP BY 1
        ) group_calculations ON group_calculations.group_id = groups.id
        LEFT JOIN (
          SELECT group_id, GROUP_CONCAT(segment_id) as segments
          FROM segment_current_groups
          WHERE profile_id = ?
          GROUP BY group_id
        ) group_segments ON group_segments.group_id = groups.id
        WHERE 1=1
          #{groups}
          #{active}
          #{segment}
          #{hot}
          #{cold}
        ORDER BY `#{escape(by)}` #{escape(order)}, groups.id
        LIMIT ?
        OFFSET ?
      ], display_trait, display_trait, profile_id, profile_id, limit, offset).to_a
    end

    def new_groups(profile_id, lookback:, trait_scope:, display_trait:)
      query(%[
        SELECT
          groups.id AS id,
          MIN(#{trait_scope}_name.last_value) AS name,
          IFNULL(AVG(IF(score > 0, score, NULL)), 0) AS score,
          IFNULL(AVG(IF(score > 0, score, NULL)), 0) - IFNULL(AVG(IF(score_yesterday > 0, score_yesterday, NULL)), 0) AS score_change,
          groups.tracking_id AS tracking_id
        FROM users
        INNER JOIN profile_users ON users.id = profile_users.user_id
        LEFT JOIN user_calculations USING (user_id, profile_id)
        INNER JOIN user_groups ON user_groups.user_id = users.id
        LEFT JOIN groups ON groups.id = user_groups.group_id
        LEFT JOIN user_traits_with_values user_name
          ON user_name.user_id = user_groups.user_id
          AND user_name.trait_name = ?
        LEFT JOIN group_traits_with_values group_name
          ON group_name.group_id = user_groups.group_id
          AND group_name.trait_name = ?
        WHERE profile_id = ?
        AND users.id IN (
          SELECT user_id
          FROM (
            SELECT user_id, SUM(COUNT) event_count
            FROM user_event_counts_by_day
            WHERE days_since_epoch > #{today} - ?
            GROUP BY 1
          ) total_events_in_lookback
          INNER JOIN (
            SELECT user_id, SUM(COUNT) event_count
            FROM user_event_counts_all_time
            GROUP BY 1
          ) total_events_ever USING (user_id)
          WHERE total_events_in_lookback.event_count = total_events_ever.event_count
        )
        AND users.id NOT IN (#{BLACKLISTED_USERS})
        AND users.id NOT IN (#{BLACKLISTED_GROUP_USERS})
        AND groups.id NOT IN (#{BLACKLISTED_GROUPS})
        GROUP BY groups.id
        LIMIT 5
      ], display_trait, display_trait, profile_id, lookback).to_a
    end

    def group_search(query, trait_scope, display_trait, profile_id, limit: 5)
      query(%[
        SELECT
          id,
          tracking_id,
          name,
          IFNULL(CAST(active_users AS UNSIGNED), 0) active_users,
          IFNULL(score, 0.0) score
        FROM groups
        LEFT JOIN (
          SELECT
            user_groups.group_id AS id,
            MIN(#{trait_scope}_scoped.last_value) AS name,
            SUM(IF(score > 0, 1, 0)) AS active_users,
            IFNULL(AVG(IF(score > 0, score, NULL)), 0) AS score
          FROM user_groups
          LEFT JOIN user_calculations c ON c.user_id = user_groups.user_id AND profile_id = ?
          LEFT JOIN user_traits_with_values user_scoped
            ON user_scoped.user_id = user_groups.user_id
           AND user_scoped.trait_name = ?
          LEFT JOIN group_traits_with_values group_scoped
            ON group_scoped.group_id = user_groups.group_id
            AND group_scoped.trait_name = ?
          GROUP BY 1
        ) group_calculations USING (id)
        WHERE LOWER(name) LIKE LOWER(CONCAT('%', ?, '%'))
           OR LOWER(tracking_id) LIKE LOWER(CONCAT('%', ?, '%'))
        ORDER BY score DESC, id
        LIMIT ?
      ], profile_id, display_trait, display_trait, query, query, limit).to_a
    end

    def group_adoption_rate(profile_id, group_id, lookback)
      # FIXME: should this include events from today?
      query(%[
        SELECT
          COUNT(DISTINCT event_weights.event_id) AS scoring_profile_events,
          COUNT(DISTINCT event_counts.event_id) AS overall_scored_events,
          COUNT(DISTINCT recent_event_counts.event_id) AS recently_scored_events
        FROM event_weights
        LEFT JOIN user_event_counts_by_day recent_event_counts
          ON event_weights.event_id = recent_event_counts.event_id
          AND days_since_epoch >= #{today} - ?
          AND recent_event_counts.user_id IN (
            SELECT user_id
            FROM user_groups
            WHERE group_id = ?
              AND user_id NOT IN (#{BLACKLISTED_USERS})
              AND group_id NOT IN (#{BLACKLISTED_GROUPS})
          )
        LEFT JOIN user_event_counts_all_time event_counts
          ON event_weights.event_id = event_counts.event_id
          AND event_counts.user_id IN (
            SELECT user_id
            FROM user_groups
            WHERE group_id = ?
              AND user_id NOT IN (#{BLACKLISTED_USERS})
              AND group_id NOT IN (#{BLACKLISTED_GROUPS})
          )
        WHERE profile_id = ?
      ], lookback, group_id, group_id, profile_id).first
    end

    def group_stats(profile_id, lookback, segment_id: nil, active_groups: false)
      # FIXME: should score be *100 when it isn't elsewhere? e.g. user_stats
      # FIXME: should groups be included in the total_groups count if the have no users?
      # FIXME: should groups be included in the total_groups count if the have only blacklisted users?
      # FIXME: should adoption rate calculations consider inactive users and groups?
      # FIXME: should avg_total_score exclude inactive groups?

      segment = if segment_id
        %[
          AND user_groups.group_id IN (
            SELECT group_id
            FROM segment_current_groups
            WHERE segment_id = #{escape(segment_id)}
              AND profile_id = #{escape(profile_id)}
          )
        ]
      end

      active = active_groups ? ' WHERE groups.average_user_score > 0 ' : ''

      query(%[
        SELECT
          IFNULL(CAST(SUM(IF(groups.active_users > 0, 1, 0)) AS UNSIGNED), 0) AS active_groups,
          IFNULL(CAST(SUM(IF(groups.active_users_yesterday > 0, 1, 0)) AS UNSIGNED), 0) AS active_groups_yesterday,
          COUNT(groups.id) AS total_groups,
          IFNULL(AVG(groups.average_user_score), 0.0) AS avg_score,
          IFNULL(AVG(groups.average_user_score_yesterday), 0.0) AS avg_score_yesterday,
          IFNULL(AVG(groups.total_score), 0.0) AS avg_total_score,
          IFNULL(AVG(groups.total_score_yesterday), 0.0) AS avg_total_score_yesterday,
          IFNULL(AVG(IF(groups.total_score > 0, groups.active_users, NULL)), 0.0) AS avg_active_users,
          IFNULL(AVG(IF(
            groups.total_score_yesterday > 0, groups.active_users_yesterday, NULL
          )), 0.0) AS avg_active_users_yesterday,
          IFNULL(AVG(IF(
            groups.total_score > 0, groups.active_users_percentage, NULL
          )), 0.0) AS avg_active_users_percentage,
          IFNULL(AVG(IF(
            groups.total_score_yesterday > 0, groups.active_users_percentage_yesterday, NULL
          )), 0.0) AS avg_active_users_percentage_yesterday,
          IFNULL(
            AVG(IF(groups.total_score > 0, groups.avg_overall_event_counts, NULL)) /
            (SELECT count(*) FROM event_weights WHERE profile_id = ?)
          , 0.0) AS avg_overall_adoption_rate,
          IFNULL(
            AVG(IF(groups.total_score > 0, groups.avg_event_counts, NULL)) /
            (SELECT count(*) FROM event_weights WHERE profile_id = ?)
          , 0.0) AS avg_adoption_rate
        FROM (
          SELECT
            user_groups.group_id AS id,
            SUM(score) * 100 AS total_score,
            SUM(score_yesterday) * 100 AS total_score_yesterday,
            SUM(score) / SUM(IF(score > 0, 1, 0)) AS average_user_score,
            SUM(score_yesterday) /  SUM(IF(score_yesterday > 0, 1, 0)) AS average_user_score_yesterday,
            SUM(IF(score > 0, 1, 0)) AS active_users,
            SUM(IF(score_yesterday > 0, 1, 0)) AS active_users_yesterday,
            AVG(IF(score > 0, 1, 0)) AS active_users_percentage,
            AVG(IF(score_yesterday > 0, 1, 0)) AS active_users_percentage_yesterday,
            AVG(IF(score > 0, user_events.count, NULL)) AS avg_overall_event_counts,
            AVG(IF(score > 0, event_counts_by_day.count, NULL)) AS avg_event_counts
          FROM user_groups
          INNER JOIN profile_users USING (user_id)
          LEFT JOIN user_calculations USING (user_id, profile_id)
          LEFT JOIN (
            SELECT
              user_id,
              COUNT(DISTINCT event_id) AS count
            FROM user_event_scores_by_day
            WHERE days_since_epoch >= #{today} - ?
              AND days_since_epoch < #{today}
              AND profile_id = ?
            GROUP BY user_id
          ) event_counts_by_day USING (user_id)
          LEFT JOIN (
            SELECT
              user_id,
              COUNT(event_counts.event_id) AS count
            FROM user_event_counts_all_time event_counts
            INNER JOIN event_weights
              ON event_counts.event_id = event_weights.event_id
            WHERE event_weights.profile_id = ?
            GROUP BY user_id
          ) user_events USING (user_id)
          WHERE profile_id = ?
          AND user_groups.user_id NOT IN (#{BLACKLISTED_USERS})
          AND user_groups.group_id NOT IN (#{BLACKLISTED_GROUPS})
          #{segment}
          GROUP BY user_groups.group_id
        ) groups
        #{active}
      ], profile_id, profile_id, lookback, profile_id, profile_id, profile_id).to_a.first
    end

    def group_name(group_id:, display_trait:, trait_scope:)
      # FIXME: should we only consider profile users when determining the user-scoped group name?
      query(%[
        SELECT
          MIN(#{trait_scope}_name.last_value) AS name
        FROM groups
        LEFT JOIN user_groups ON user_groups.group_id = groups.id
        LEFT JOIN user_traits_with_values user_name
          ON user_name.user_id = user_groups.user_id
         AND user_name.trait_name = ?
        LEFT JOIN group_traits_with_values group_name
          ON group_name.group_id = groups.id
          AND group_name.trait_name = ?
        WHERE groups.id = ?
          AND user_groups.user_id NOT IN (#{BLACKLISTED_USERS})
      ], display_trait, display_trait, group_id).first.try(:[], 'name')
    end

    def count_groups(profile_id:, segment_id: nil, active_groups: false)
      # FIXME: should groups with no users be counted?
      # FIXME: should groups made up of only backlisted users be counted?

      active = 'AND score > 0' if active_groups

      segment = if segment_id
                  %[
                    AND group_id IN (
                      SELECT group_id
                      FROM segment_current_groups
                      WHERE segment_id = #{escape(segment_id)}
                        AND profile_id = #{escape(profile_id)}
                    )
                  ]
                end

      query(%[
        SELECT COUNT(DISTINCT group_id)
        FROM user_groups
        INNER JOIN profile_users USING (user_id)
        LEFT JOIN user_calculations USING (user_id, profile_id)
        WHERE profile_id = ?
          AND user_id NOT IN (#{BLACKLISTED_USERS})
          AND group_id NOT IN (#{BLACKLISTED_GROUPS})
          #{active}
          #{segment}
      ], profile_id).first.values.first.to_i
    end

    def top_groups_by_event(event_id:, profile_id:, display_trait:, trait_scope:, lookback: 7, limit: 20)
      # FIXME: today should not be included if lookback > 0

      query(%[
        SELECT
          user_groups.group_id AS id,
          MIN(#{trait_scope}_name.last_value) AS name,
          CAST(SUM(event_counts.count) AS UNSIGNED) AS count,
          IFNULL(AVG(IF(score > 0, score, NULL)), 0.0) AS score,
          IFNULL(AVG(IF(score_yesterday > 0, score_yesterday, NULL)), 0.0) AS score_yesterday,
          IFNULL(AVG(IF(score_last_period > 0, score_last_period, NULL)), 0.0) AS score_last_period,
          IFNULL(AVG(IF(score > 0, score, NULL)), 0.0) - IFNULL(AVG(IF(score_yesterday > 0, score_yesterday, NULL)), 0.0) AS score_change
        FROM user_groups
        INNER JOIN profile_users USING (user_id)
        LEFT JOIN user_calculations USING (user_id, profile_id)
        INNER JOIN (
          SELECT user_id, SUM(count) AS count
          FROM user_event_counts_by_day
          WHERE event_id = ?
            AND days_since_epoch >= #{today} - ?
          GROUP BY 1
        ) event_counts USING (user_id)
        LEFT JOIN user_traits_with_values user_name
          ON user_name.user_id = user_groups.user_id
         AND user_name.trait_name = ?
        LEFT JOIN group_traits_with_values group_name
          ON group_name.group_id = user_groups.group_id
          AND group_name.trait_name = ?
        WHERE profile_id = ?
          AND user_groups.user_id NOT IN (#{BLACKLISTED_USERS})
          AND user_groups.group_id NOT IN (#{BLACKLISTED_GROUPS})
        GROUP BY user_groups.group_id
        ORDER BY count DESC, id
        LIMIT ?
      ], event_id, lookback, display_trait, display_trait, profile_id, limit).to_a
    end

    def count_active_users_for_group(group_id, profile_id)
      query(%[
        SELECT COUNT(*)
        FROM user_groups
        INNER JOIN user_calculations USING (user_id)
        WHERE profile_id = ?
          AND group_id = ?
          AND raw_score > 0
          AND user_id NOT IN (#{BLACKLISTED_USERS})
      ], profile_id, group_id).first.values.first
    end

    def count_total_users_for_group(group_id, profile_id)
      query(%[
        SELECT COUNT(*)
        FROM user_groups
        INNER JOIN profile_users USING (user_id)
        WHERE profile_id = ?
          AND group_id = ?
          AND user_groups.user_id NOT IN (#{BLACKLISTED_USERS})
      ], profile_id, group_id).first.values.first
    end

    def traits_for_group(group_id)
      # FIXME: don't use camelCase
      query(%[
        SELECT
          trait_name as name,
          last_value as lastValue
        FROM group_traits_with_values
        WHERE group_id = ?
        ORDER BY 1
      ], group_id).to_a
    end

    def trait_for_all_groups(trait_name)
      # FIXME: should blacklisted groups be excluded?
      query(%[
        SELECT
          group_id,
          last_value as value
        FROM group_traits_with_values
        WHERE trait_name = ?
        ORDER BY 1
      ], trait_name).to_a
    end

    def group_first_seen(group_id)
      # FIXME: should blacklisted users be excluded?
      query(%[
        SELECT
          IFNULL(
            #{tenure_expr('tv.value')},
            (
              SELECT MIN(#{tenure_expr('tv.value')}) AS min_created_at
              FROM user_groups
              INNER JOIN user_trait_values utv
                 ON utv.user_id = user_groups.user_id
                AND utv.trait_id = (SELECT id FROM user_traits WHERE name = '#{CREATED_AT_TRAIT}')
              INNER JOIN trait_values tv ON tv.id = last_value_id
              WHERE group_id = ?
            )
          ) AS first_seen
        FROM groups
        LEFT JOIN group_trait_values gtv
           ON gtv.group_id = groups.id
          AND gtv.trait_id = (SELECT id FROM group_traits WHERE name = '#{CREATED_AT_TRAIT}')
        LEFT JOIN trait_values tv ON tv.id = last_value_id
        WHERE groups.id = ?
      ], group_id, group_id).first&.values&.first
    end

    def group_last_seen(group_id, profile_id)
      # FIXME: should blacklisted users be excluded?
      query(%[
        SELECT #{last_active_expr} AS last_seen
        FROM user_groups
        INNER JOIN user_event_scores_by_day USING (user_id)
        WHERE group_id = ? AND profile_id = ?
      ], group_id, profile_id).first&.values&.first
    end

    def group_blacklist
      query('SELECT group_id FROM group_blacklist').to_a
    end

    def blacklist_group(group_id)
      query('INSERT IGNORE INTO group_blacklist (group_id) VALUES (?)', group_id)
    end

    def whitelist_group(group_id)
      query('DELETE FROM group_blacklist WHERE group_id = ?', group_id)
    end

    def group_blacklisted?(group_id)
      query('SELECT group_id FROM group_blacklist WHERE group_id = ?', group_id).any?
    end
  end
end
