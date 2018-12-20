module ReportingDB
  module GroupQueries
    include Snippets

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
    def groups(trait_scope:, **options)
      if trait_scope == 'group'
        groups_with_group_scoped_name(**options)
      else
        groups_with_user_scoped_name(**options)
      end
    end

    def groups_with_user_scoped_name(profile_id:, display_trait:, lookback: 7, by: 'score', order:'DESC', limit: 50, offset: 0, segment_id: nil, active_groups: false)
      segment = if segment_id
        %[
          AND user_groups.group_id IN (
            SELECT group_id
            FROM segment_current_groups
            WHERE segment_id = #{escape(segment_id)}
          )
        ].squish
      end

      active = active_groups ? ' AND user_scores.score > 0 ' : ''

      query(%[
        SELECT
          user_groups.group_id AS id,
          MIN(tv.value) AS name,
          IFNULL(AVG(IF(score > 0, score, NULL)), 0) AS score,
          AVG(IF(score_yesterday > 0, score_yesterday, NULL)) AS score_yesterday,
          AVG(IF(score_last_period > 0, score_last_period, NULL)) AS score_last_period,
          AVG(IF(score > 0, score, NULL)) - AVG(IF(score_yesterday > 0, score_yesterday, NULL)) AS score_change,
          IFNULL(SUM(score), 0) AS total_score,
          COUNT(*) AS total_users,
          SUM(IF(score > 0, 1, 0)) AS active_users,
          (SUM(IF(score > 0, 1, 0)) / COUNT(*)) AS active_user_percentage,
          groups.tracking_id AS tracking_id,
          group_segments.segments
        FROM user_groups
        INNER JOIN users ON user_groups.user_id = users.id
        INNER JOIN groups ON user_groups.group_id = groups.id
        INNER JOIN profile_users USING (user_id)
        LEFT JOIN (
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
          FROM user_event_scores_by_day
          WHERE days_since_epoch >= #{today} - ? * 2
            AND days_since_epoch < #{today}
            AND profile_id = ?
          GROUP BY user_id
        ) user_scores USING (user_id)
        LEFT JOIN user_trait_values utv
          ON utv.user_id = user_scores.user_id
         AND utv.trait_id = (SELECT id FROM user_traits WHERE name = ?)
        LEFT JOIN trait_values tv ON tv.id = last_value_id
        LEFT JOIN (
          SELECT group_id, GROUP_CONCAT(segment_id) as segments
          FROM segment_current_groups
          WHERE profile_id = ?
          GROUP BY group_id
        ) group_segments ON group_segments.group_id = user_groups.group_id
        WHERE profile_id = ?
          AND user_groups.user_id NOT IN (#{BLACKLISTED_USERS})
          AND user_groups.group_id NOT IN (#{BLACKLISTED_GROUPS})
          #{segment}
          #{active}
        GROUP BY user_groups.group_id
        ORDER BY `#{escape(by)}` #{escape(order)}
        LIMIT ?
        OFFSET ?
      ].squish, lookback, lookback, profile_id, lookback, lookback,
        profile_id, lookback, lookback, profile_id, lookback, profile_id,
        display_trait, profile_id, profile_id, limit, offset).to_a
    end

    def groups_with_group_scoped_name(profile_id:, display_trait:, lookback: 7, by: 'score', order:'DESC', limit: 50, offset: 0, segment_id: nil, active_groups: false)
      segment = if segment_id
        %[
          AND group_scores.id IN (
            SELECT group_id
            FROM segment_current_groups
            WHERE segment_id = #{escape(segment_id)}
          )
        ].squish
      end

      active = active_groups ? ' AND group_scores.score > 0 ' : ''

      query(%[
        SELECT
          tv.value AS name,
          group_scores.*,
          tracking_id,
          segments
        FROM (
          SELECT
            user_groups.group_id AS id,
            IFNULL(AVG(IF(score > 0, score, NULL)), 0) AS score,
            AVG(IF(score_yesterday > 0, score_yesterday, NULL)) AS score_yesterday,
            AVG(IF(score_last_period > 0, score_last_period, NULL)) AS score_last_period,
            AVG(IF(score > 0, score, NULL)) - AVG(IF(score_yesterday > 0, score_yesterday, NULL)) AS score_change,
            IFNULL(SUM(score), 0) AS total_score,
            COUNT(*) AS total_users,
            SUM(IF(score > 0, 1, 0)) AS active_users,
            (SUM(IF(score > 0, 1, 0)) / COUNT(*)) AS active_user_percentage
          FROM user_groups
          INNER JOIN users ON user_groups.user_id = users.id
          INNER JOIN profile_users USING (user_id)
          LEFT JOIN (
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
            FROM user_event_scores_by_day
            WHERE days_since_epoch >= #{today} - ? * 2
              AND days_since_epoch < #{today}
              AND profile_id = ?
            GROUP BY user_id
          ) user_scores USING (user_id)
          WHERE profile_id = ?
            AND user_groups.user_id NOT IN (#{BLACKLISTED_USERS})
          GROUP BY user_groups.group_id
        ) group_scores
        INNER JOIN groups USING (id)
        LEFT JOIN group_trait_values gtv
          ON gtv.group_id = group_scores.id
         AND gtv.trait_id = (SELECT id FROM group_traits WHERE name = ?)
        LEFT JOIN trait_values tv ON tv.id = last_value_id
        LEFT JOIN (
          SELECT group_id, GROUP_CONCAT(segment_id) as segments
          FROM segment_current_groups
          WHERE profile_id = ?
          GROUP BY group_id
        ) group_segments ON group_segments.group_id = groups.id
        WHERE groups.id NOT IN (#{BLACKLISTED_GROUPS})
        #{segment}
        #{active}
        ORDER BY `#{escape(by)}` #{escape(order)}
        LIMIT ?
        OFFSET ?
      ].squish, lookback, lookback, profile_id, lookback, lookback, profile_id,
        lookback, lookback, profile_id, lookback, profile_id, profile_id,
        display_trait, profile_id, limit, offset).to_a
    end

    def group_search(query, trait_scope, display_trait, profile_id, lookback, limit: 5, offset: 0)
      query(%[
        SELECT
          user_groups.group_id AS id,
          groups.tracking_id AS tracking_id,
          MIN(#{trait_scope}_scoped.last_value) AS name,
          SUM(IF(score > 0, 1, 0)) AS active_users,
          IFNULL(AVG(IF(score > 0, score, NULL)), 0) AS score
        FROM user_groups
        INNER JOIN users ON user_groups.user_id = users.id
        INNER JOIN groups ON user_groups.group_id = groups.id
        LEFT JOIN (
          SELECT
            user_id,
            1 - EXP(SUM(IF(days_since_epoch >= #{today} - ?, score, 0))
                    * (SELECT -lambda FROM score_parameters
                       WHERE duration = ?
                       AND profile_id = ?))
              AS score
          FROM user_event_scores_by_day
          WHERE days_since_epoch >= #{today} - ?
            AND days_since_epoch < #{today}
            AND profile_id = ?
            AND user_id NOT IN (#{BLACKLISTED_USERS})
            AND user_id NOT IN (#{BLACKLISTED_GROUP_USERS})
          GROUP BY user_id
        ) user_scores USING (user_id)
        LEFT JOIN user_traits_with_values user_scoped 
          ON user_scoped.user_id = user_scores.user_id
         AND user_scoped.trait_name = ?
        LEFT JOIN group_traits_with_values group_scoped
          ON group_scoped.group_id = user_groups.group_id
          AND group_scoped.trait_name = ?
        WHERE
          LOWER(#{trait_scope}_scoped.last_value)
          LIKE LOWER(CONCAT('%', ?, '%'))
        GROUP BY user_groups.group_id
        ORDER BY score DESC
        LIMIT ?
        OFFSET ?
      ].squish, lookback, lookback, profile_id, lookback, profile_id,
        display_trait, display_trait, query, limit, offset).to_a
    end

    def group_adoption_rate(profile_id, group_id, lookback)
      query(%[
        SELECT
          COUNT(DISTINCT event_weights.event_id) AS scoring_profile_events,
          COUNT(DISTINCT event_counts.event_id) AS overall_scored_events,
          COUNT(DISTINCT recent_event_counts.event_id) AS recently_scored_events
        FROM event_weights
        LEFT JOIN user_event_counts_by_day recent_event_counts
          ON event_weights.event_id = recent_event_counts.event_id
          AND days_since_epoch >= #{today} - ? - 1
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
      ].squish, lookback, group_id, group_id, profile_id).first
    end

    def group_stats(profile_id, lookback, segment_id: nil, active_groups: false)
      segment = if segment_id
        %[
          AND user_groups.group_id IN (
            SELECT group_id
            FROM segment_current_groups
            WHERE segment_id = #{escape(segment_id)}
          )
        ].squish
      end

      active = active_groups ? ' WHERE groups.average_user_score > 0 ' : ''

      query(%[
        SELECT
          SUM(IF(groups.active_users > 0, 1, 0)) AS active_groups,
          SUM(IF(groups.active_users_yesterday > 0, 1, 0)) AS active_groups_yesterday,
          COUNT(groups.id) AS total_groups,
          AVG(groups.average_user_score) AS avg_score,
          AVG(groups.average_user_score_yesterday) AS avg_score_yesterday,
          AVG(groups.total_score) AS avg_total_score,
          AVG(groups.total_score_yesterday) AS avg_total_score_yesterday,
          AVG(IF(groups.total_score > 0, groups.active_users, NULL)) AS avg_active_users,
          AVG(IF(
            groups.total_score_yesterday > 0, groups.active_users_yesterday, NULL
          )) AS avg_active_users_yesterday,
          AVG(IF(
            groups.total_score > 0, groups.active_users_percentage, NULL
          )) AS avg_active_users_percentage,
          AVG(IF(
            groups.total_score_yesterday > 0, groups.active_users_percentage_yesterday, NULL
          )) AS avg_active_users_percentage_yesterday,
          (
            AVG(IF(groups.total_score > 0, groups.avg_overall_event_counts, NULL)) /
            (SELECT count(*) FROM event_weights WHERE profile_id = ?)
          ) AS avg_overall_adoption_rate,
          (
            AVG(IF(groups.total_score > 0, groups.avg_event_counts, NULL)) /
            (SELECT count(*) FROM event_weights WHERE profile_id = ?)
          ) AS avg_adoption_rate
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
            AVG(IF(score > 0, user_scores.event_count, NULL)) AS avg_event_counts
          FROM user_groups
          INNER JOIN profile_users USING (user_id)
          LEFT JOIN (
            SELECT
              user_id,
              COUNT(event_id) AS event_count,
              1 - EXP(SUM(IF(days_since_epoch >= #{today} - ?, score, 0))
                      * (SELECT -lambda FROM score_parameters
                         WHERE duration = ?
                         AND profile_id = ?))
                AS score,
              1 - EXP(SUM(IF(days_since_epoch < #{today - 1}, score, 0))
                      * (SELECT -lambda FROM score_parameters
                         WHERE duration = ?
                         AND profile_id = ?))
                AS score_yesterday
            FROM user_event_scores_by_day
            WHERE days_since_epoch >= #{today} - ? - 1
              AND days_since_epoch < #{today}
              AND profile_id = ?
            GROUP BY user_id
          ) user_scores USING (user_id)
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
      ].squish, profile_id, profile_id, lookback, lookback, profile_id, lookback,
        profile_id, lookback, profile_id, profile_id, profile_id).to_a.first
    end

    def group_name(trait_scope:, **options)
      if trait_scope == 'group'
        group_name_with_group_scope(**options)
      else
        group_name_with_user_scope(**options)
      end
    end

    def group_name_with_group_scope(group_id:, display_trait:)
      query(%[
        SELECT
          tv.value AS name
        FROM groups
        LEFT JOIN group_trait_values gtv
          ON gtv.group_id = groups.id
         AND gtv.trait_id = (SELECT id FROM group_traits WHERE name = ?)
        LEFT JOIN trait_values tv ON tv.id = last_value_id
        WHERE groups.id = ?
      ].squish, display_trait, group_id).to_a.first.try(:[], 'name')
    end

    def group_name_with_user_scope(group_id:, display_trait:)
      query(%[
        SELECT
          MIN(tv.value) AS name
        FROM groups
        LEFT JOIN user_groups ON user_groups.group_id = groups.id
        INNER JOIN profile_users USING (user_id)
        LEFT JOIN user_trait_values utv
          ON utv.user_id = user_groups.user_id
         AND utv.trait_id = (SELECT id FROM user_traits WHERE name = ?)
        LEFT JOIN trait_values tv ON tv.id = last_value_id
        WHERE groups.id = ?
          AND user_groups.user_id NOT IN (#{BLACKLISTED_USERS})
      ].squish, display_trait, group_id).to_a.first.try(:[], 'name')
    end

    def count_groups(profile_id:, segment_id: nil, active_groups: false, lookback: nil)
      if active_groups
        return query(%[
          SELECT COUNT(DISTINCT group_id)
          FROM user_groups
          INNER JOIN (
            SELECT
              user_id,
              1 - EXP(SUM(IF(days_since_epoch >= #{today} - ?, score, 0))
                * (SELECT -lambda FROM score_parameters
                    WHERE duration = ?
                    AND profile_id = ?))
              AS score
            FROM user_event_scores_by_day
            WHERE days_since_epoch >= #{today} - ? * 2
              AND days_since_epoch < #{today}
              AND profile_id = ?
            GROUP BY user_id
          ) scores USING (user_id)
          WHERE score > 0
            AND user_id NOT IN (#{BLACKLISTED_USERS})
            AND user_id NOT IN (#{BLACKLISTED_GROUP_USERS})
        ].squish, lookback, lookback, profile_id,
          lookback, profile_id).first.values.first.to_i
      end

      segment_select = segment_id.nil? ? '' : %[
        AND group_id IN (
          SELECT group_id
          FROM segment_current_groups
          WHERE segment_id = #{escape(segment_id)}
        )
      ].squish

      query(%[
        SELECT COUNT(DISTINCT group_id)
        FROM user_groups
        INNER JOIN profile_users USING (user_id)
        WHERE profile_id = ?
          AND user_groups.user_id NOT IN (#{BLACKLISTED_USERS})
          AND user_groups.group_id NOT IN (#{BLACKLISTED_GROUPS})
          #{segment_select}
      ].squish, profile_id).first.values.first.to_i
    end

    def top_groups_by_event(trait_scope:, **options)
      if trait_scope == 'group'
        top_groups_with_group_scoped_name_by_event(**options)
      else
        top_groups_with_user_scoped_name_by_event(**options)
      end
    end

    def top_groups_with_group_scoped_name_by_event(event_id:, profile_id:, display_trait:, lookback: 7, limit: 20)
      query(%[
        SELECT
          tv.value AS name,
          group_scores.*
        FROM (
          SELECT
            group_id AS id,
            SUM(event_count) AS count,
            AVG(IF(score > 0, score, NULL)) AS score,
            AVG(IF(score_yesterday > 0, score_yesterday, NULL)) AS score_yesterday,
            AVG(IF(score_last_period > 0, score_last_period, NULL)) AS score_last_period,
            AVG(IF(score > 0, score, NULL)) - AVG(IF(score_yesterday > 0, score_yesterday, NULL)) AS score_change
          FROM user_groups
          INNER JOIN profile_users USING (user_id)
          LEFT JOIN (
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
          ) user_scores USING (user_id)
          WHERE profile_id = ?
            AND user_groups.user_id NOT IN (#{BLACKLISTED_USERS})
          GROUP BY group_id
        ) group_scores
        LEFT JOIN group_trait_values gtv
          ON gtv.group_id = group_scores.id
         AND gtv.trait_id = (SELECT id FROM group_traits WHERE name = ?)
        LEFT JOIN trait_values tv ON tv.id = last_value_id
        WHERE group_scores.id NOT IN (#{BLACKLISTED_GROUPS})
        ORDER BY count DESC
        LIMIT ?
      ].squish, event_id, lookback, lookback, lookback, profile_id, lookback, lookback, profile_id, lookback,
        lookback, profile_id, lookback, profile_id, profile_id, display_trait, limit).to_a
    end

    def top_groups_with_user_scoped_name_by_event(event_id:, profile_id:, display_trait:, lookback: 7, limit: 20)
      query(%[
        SELECT
          group_scores.*
        FROM (
          SELECT
            group_id AS id,
            MIN(tv.value) AS name,
            SUM(event_count) AS count,
            AVG(IF(score > 0, score, NULL)) AS score,
            AVG(IF(score_yesterday > 0, score_yesterday, NULL)) AS score_yesterday,
            AVG(IF(score_last_period > 0, score_last_period, NULL)) AS score_last_period,
            AVG(IF(score > 0, score, NULL)) - AVG(IF(score_yesterday > 0, score_yesterday, NULL)) AS score_change
          FROM user_groups
          INNER JOIN profile_users USING (user_id)
          LEFT JOIN (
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
          ) user_scores USING (user_id)
          LEFT JOIN user_trait_values utv
            ON utv.user_id = user_scores.user_id
           AND utv.trait_id = (SELECT id FROM user_traits WHERE name = ?)
          LEFT JOIN trait_values tv ON tv.id = last_value_id
          WHERE profile_id = ?
            AND user_groups.user_id NOT IN (#{BLACKLISTED_USERS})
          GROUP BY group_id
        ) group_scores
        WHERE id NOT IN (#{BLACKLISTED_GROUPS})
        ORDER BY count DESC
        LIMIT ?
      ].squish, event_id, lookback, lookback, lookback, profile_id, lookback, lookback, profile_id, lookback,
        lookback, profile_id, lookback, profile_id, display_trait, profile_id, limit).to_a
    end

    def user_event_breakdown_for_group(group_id, profile_id, lookback: 7, by: 'score', order:'DESC', limit: 50, offset: 0)
      cases = weighted_event_map(profile_id).map do |id, name|
        ", SUM(IF(event_id = #{escape(id)} AND days_since_epoch >= #{today} - #{escape(lookback)}, count, 0)) AS `#{escape(name)}`"
      end

      query(%[
        SELECT
          user_groups.user_id AS id,
          tracking_id,
          #{tenure_expr('created_at_tv.value')} AS first_seen,
          email_tv.value AS email,
          scores.*,
          score - score_yesterday AS score_change
        FROM user_groups
        INNER JOIN profile_users USING (user_id)
        INNER JOIN users ON users.id = user_groups.user_id
        LEFT JOIN (
          SELECT
            user_id,
            #{last_active_expr} AS last_seen,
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
            1 - EXP(SUM(IF(days_since_epoch >= #{today} - ? * 2 AND
                           days_since_epoch < #{today} - ?, score, 0))
                    * (SELECT -lambda FROM score_parameters
                       WHERE duration = ?
                       AND profile_id = ?))
              AS score_last_period
            #{cases.join(' ')}
          FROM user_event_scores_by_day
          WHERE days_since_epoch < #{today}
            AND profile_id = ?
          GROUP BY user_id
        ) AS scores USING (user_id)
        LEFT JOIN user_trait_values email_utv
           ON email_utv.user_id = user_groups.user_id
          AND email_utv.trait_id = (SELECT id FROM user_traits WHERE name = 'email')
        LEFT JOIN trait_values email_tv ON email_tv.id = email_utv.last_value_id
        LEFT JOIN user_trait_values created_at_utv
           ON created_at_utv.user_id = user_groups.user_id
          AND created_at_utv.trait_id = (SELECT id FROM user_traits WHERE name = '#{CREATED_AT_TRAIT}')
        LEFT JOIN trait_values created_at_tv ON created_at_tv.id = created_at_utv.last_value_id
        WHERE profile_id = ?
          AND group_id = ?
          AND user_groups.user_id NOT IN (#{BLACKLISTED_USERS})
        ORDER BY `#{escape(by)}` #{escape(order)}, email DESC
        LIMIT ?
        OFFSET ?
      ].squish, lookback, lookback, profile_id, lookback, lookback, profile_id, lookback, lookback, lookback,
        profile_id, profile_id, profile_id, group_id, limit, offset).to_a
    end

    def count_active_users_for_group(group_id, profile_id, lookback: 7)
      query(%[
        SELECT COUNT(*)
        FROM user_groups
        INNER JOIN (
          SELECT user_id
          FROM user_event_scores_by_day
          WHERE days_since_epoch >= #{today} - ?
            AND days_since_epoch < #{today}
            AND profile_id = ?
          GROUP BY user_id
          HAVING SUM(score) > 0
        ) user_scores USING (user_id)
        WHERE group_id = ?
          AND user_id NOT IN (#{BLACKLISTED_USERS})
      ].squish, lookback, profile_id, group_id).first.values.first
    end

    def count_total_users_for_group(group_id, profile_id)
      query(%[
        SELECT COUNT(*)
        FROM user_groups
        INNER JOIN profile_users USING (user_id)
        WHERE profile_id = ?
          AND group_id = ?
          AND user_groups.user_id NOT IN (#{BLACKLISTED_USERS})
      ].squish, profile_id, group_id).first.values.first
    end

    def traits_for_group(group_id)
      query(%[
        SELECT
          trait_name as name,
          last_value as lastValue
        FROM group_traits_with_values
        WHERE group_id = ?
      ].squish, group_id).to_a
    end

    def trait_for_all_groups(trait_name)
      query(%[
        SELECT
          group_id,
          last_value as value
        FROM group_traits_with_values
        WHERE trait_name = ?
      ].squish, trait_name).to_a
    end

    def group_first_seen(group_id)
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
      ].squish, group_id, group_id).first.values.first
    end

    def group_last_seen(group_id, profile_id)
      query(%[
        SELECT #{last_active_expr} AS last_seen
        FROM user_groups
        INNER JOIN user_event_scores_by_day USING (user_id)
        WHERE group_id = ? AND profile_id = ?
      ].squish, group_id, profile_id).first.values.first
    end

    def score_trend_for_group(group_id, profile_id, lookback: 7)
      query(%[
        SELECT
          groups.id,
          score
        FROM groups
        LEFT JOIN (
          SELECT
            group_id AS id,
            AVG(score) AS score
          FROM user_groups
          INNER JOIN profile_users USING (user_id)
          LEFT JOIN (
            SELECT
              user_id,
              1 - EXP(SUM(score)
                      * (SELECT -lambda FROM score_parameters
                         WHERE duration = ?
                         AND profile_id = ?))
                AS score
            FROM user_event_scores_by_day
            WHERE days_since_epoch >= #{today} - ?
              AND days_since_epoch < #{today}
              AND profile_id = ?
            GROUP BY user_id
          ) user_scores USING (user_id)
          WHERE user_groups.user_id NOT IN (#{BLACKLISTED_USERS})
            AND profile_id = ?
            AND group_id = ?
          GROUP BY group_id
        ) group_scores USING (id)
        WHERE groups.id = ?
      ].squish, lookback, profile_id, lookback, profile_id, profile_id, group_id, group_id).to_a.first
    end

    def group_blacklist
      query(%[
        SELECT group_id
        FROM group_blacklist
      ].squish).to_a
    end

    def blacklist_group(group_id, profile_id)
      query(%[
        INSERT IGNORE INTO group_blacklist (group_id)
        VALUES (?)
      ].squish, group_id).to_a.first
    end

    def whitelist_group(group_id, profile_id)
      query(%[
        DELETE FROM group_blacklist
        WHERE group_id = ?
      ].squish, group_id).to_a.first
    end

    def group_blacklisted?(group_id, profile_id)
      query(%[
        SELECT group_id
        FROM group_blacklist
        WHERE group_id = ?
      ].squish, group_id).to_a.first
    end
  end
end
