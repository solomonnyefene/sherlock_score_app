module ReportingDB
  # Methods in the Segments module pertain to querying information about
  # segments, and so the methods here are grouped by domain primarily for
  # organizational purposes rather than with an eye toward re-use or toward
  # defining some interface.  They also rely on the methods defined in
  # ReportingDB::Connection: #query/2, #execute/2, #escape/1, #transaction/1
  module SegmentsQueries
    include Snippets

    def segment_subjects(scope:, **args)
      if scope == 'account'
        segment_accounts(**args)
      else
        segment_users(**args)
      end
    end

    def count_segment_subjects(scope:, **args)
      if scope == 'account'
        count_account_segment_subjects(**args)
      else
        count_user_segment_subjects(**args)
      end
    end

    def count_account_segment_subjects(profile_id:, segment_id:, **options)
      query(%[
        SELECT COUNT(*) AS count
        FROM segment_current_groups
        WHERE profile_id = ?
          AND segment_id = ?
          AND group_id NOT IN (#{BLACKLISTED_GROUPS})
      ].squish, profile_id, segment_id).to_a.first['count'].to_i
    end

    def count_user_segment_subjects(profile_id:, segment_id:, **options)
      query(%[
        SELECT COUNT(*) AS count
        FROM segment_current_users
        WHERE profile_id = ?
          AND segment_id = ?
          AND user_id NOT IN (#{BLACKLISTED_USERS})
          AND user_id NOT IN (#{BLACKLISTED_GROUP_USERS})
      ].squish, profile_id, segment_id).to_a.first['count'].to_i
    end

    def segment_subject_summary(scope:, **args)
      if scope == 'account'
        segment_account_summary(**args)
      else
        segment_user_summary(**args)
      end
    end

    def segment_user_summary(profile_id:, lookback:, limit: 50, offset: 0, order: 'DESC', by: 'average_score', **options)
      query(%[
        SELECT
          segment_id,
          COUNT(segment_current_users.user_id) as count,
          AVG(score) as average_score
        FROM segment_current_users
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
        ) user_scores ON user_scores.user_id = segment_current_users.user_id
        WHERE segment_current_users.user_id NOT IN (#{BLACKLISTED_USERS})
          AND segment_current_users.user_id NOT IN (#{BLACKLISTED_GROUP_USERS})
          AND profile_id = ?
        #{options[:segment_id] ? "AND segment_id = #{escape(options[:segment_id])}" : ''}
        GROUP BY segment_id
        ORDER BY `#{escape(by)}` #{escape(order)}
        LIMIT ?
        OFFSET ?
      ].squish, lookback, profile_id, lookback, profile_id, profile_id, limit, offset).to_a
    end

    def segment_users(profile_id:, segment_id:, lookback:, limit: 50, offset: 0, order: 'DESC', by: 'score', **options)
      cases = weighted_event_map(profile_id).map do |id, name|
        ", SUM(IF(event_id = #{escape(id)} AND days_since_epoch >= #{today} - #{escape(lookback)}, count, 0)) AS `#{escape(name)}`"
      end

      query(%[
        SELECT
          segment_current_users.user_id AS id,
          tracking_id,
          tv.value AS email,
          score - score_yesterday AS score_change,
          scores.*
        FROM segment_current_users
        INNER JOIN users ON users.id = segment_current_users.user_id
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
            #{cases.join(' ')}
          FROM user_event_scores_by_day
          WHERE days_since_epoch >= #{today} - ? * 2
            AND days_since_epoch < #{today}
            AND profile_id = ?
          GROUP BY user_id
        ) scores ON scores.user_id = segment_current_users.user_id
        LEFT JOIN user_trait_values utv
           ON utv.user_id = segment_current_users.user_id
          AND utv.trait_id = (SELECT id FROM user_traits WHERE name = 'email')
        LEFT JOIN trait_values tv ON tv.id = last_value_id
        WHERE segment_id = ?
          AND profile_id = ?
          AND segment_current_users.user_id NOT IN (#{BLACKLISTED_USERS})
          AND segment_current_users.user_id NOT IN (#{BLACKLISTED_GROUP_USERS})
        ORDER BY `#{escape(by)}` #{escape(order)}, email DESC
        LIMIT ?
        OFFSET ?
      ].squish, lookback, lookback, profile_id, lookback, lookback, profile_id, lookback, lookback,
        profile_id, lookback, profile_id, segment_id, profile_id, limit, offset).to_a
    end

    def segment_account_summary(profile_id:, lookback:, limit: 50, offset: 0, order: 'DESC', by: 'average_score', **options)
      query(%[
        SELECT
          segment_id,
          COUNT(*) as count,
          IFNULL(AVG(score), 0) as average_score
        FROM segment_current_groups
        LEFT JOIN (
          SELECT
            group_id,
            AVG(score) AS score
          FROM user_groups
          INNER JOIN (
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
            HAVING SUM(score) > 0
          ) user_scores USING (user_id)
          WHERE user_groups.user_id NOT IN (#{BLACKLISTED_USERS})
          GROUP BY group_id
        ) group_scores USING (group_id)
        WHERE segment_current_groups.group_id NOT IN (#{BLACKLISTED_GROUPS})
          AND profile_id = ?
        #{options[:segment_id] ? "AND segment_id = #{escape(options[:segment_id])}" : ''}
        GROUP BY segment_id
        ORDER BY `#{escape(by)}` #{escape(order)}
        LIMIT ?
        OFFSET ?
      ].squish, lookback, profile_id, lookback, profile_id, profile_id, limit, offset).to_a
    end

    def segment_info(profile_id, scope)
      if scope == 'account'
        segment_account_info(profile_id)
      else
        segment_user_info(profile_id)
      end
    end

    def segment_account_info(profile_id)
      query(%[
        SELECT
          segment_id AS id,
          COUNT(DISTINCT group_id) AS count
        FROM segment_current_groups
        WHERE segment_current_groups.group_id NOT IN (#{BLACKLISTED_GROUPS})
          AND profile_id = ?
        GROUP BY segment_id
      ].squish, profile_id).to_a.map { |segment| [segment['id'], segment] }.to_h
    end

    def segment_user_info(profile_id)
      query(%[
        SELECT
          segment_id AS id,
          COUNT(*) AS count
        FROM segment_current_users
        WHERE segment_current_users.user_id NOT IN (#{BLACKLISTED_USERS})
          AND profile_id = ?
        GROUP BY segment_id
      ].squish, profile_id).to_a.map { |segment| [segment['id'], segment] }.to_h
    end

    def segment_accounts(trait_scope:, **options)
      if trait_scope == 'group'
        segment_accounts_with_group_scoped_name(**options)
      else
        segment_accounts_with_user_scoped_name(**options)
      end
    end

    def segment_accounts_with_user_scoped_name(profile_id:, display_trait:, segment_id:, lookback:, limit: 50, offset: 0, order: 'DESC', by: 'score', **options)
      event_map = weighted_event_map(profile_id).to_a

      user_aggs = event_map.map do |id, name|
        ", SUM(IF(event_id = #{escape(id)} AND days_since_epoch >= #{today} - #{escape(lookback)}, count, 0)) AS event_#{id}_counts"
      end

      group_aggs = event_map.each_with_index.map do |(id, name), i|
        ", SUM(event_#{escape(id)}_counts) AS `#{escape(name)}`"
      end

      query(%[
        SELECT
          group_scores.*,
          segment_current_groups.group_id AS id
        FROM segment_current_groups
        LEFT JOIN (
          SELECT
            group_id AS id,
            MIN(tv.value) AS name,
            AVG(IF(score > 0, score, NULL)) AS score,
            AVG(IF(score_yesterday > 0, score_yesterday, NULL)) AS score_yesterday,
            AVG(IF(score_last_period > 0, score_last_period, NULL)) AS score_last_period,
            AVG(IF(score > 0, score, NULL)) - AVG(IF(score_yesterday > 0, score_yesterday, NULL)) AS score_change
            #{group_aggs.join(' ')}
          FROM user_groups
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
              #{user_aggs.join(' ')}
            FROM user_event_scores_by_day
            WHERE days_since_epoch >= #{today} - ? * 2
              AND days_since_epoch < #{today}
              AND profile_id = ?
            GROUP BY user_id
          ) user_scores USING (user_id)
          LEFT JOIN user_trait_values utv
            ON utv.user_id = user_groups.user_id
           AND utv.trait_id = (SELECT id FROM user_traits WHERE name = ?)
          LEFT JOIN trait_values tv ON tv.id = last_value_id
          WHERE user_groups.user_id NOT IN (#{BLACKLISTED_USERS})
          GROUP BY group_id
        ) group_scores ON group_scores.id = segment_current_groups.group_id
        WHERE segment_current_groups.group_id NOT IN (#{BLACKLISTED_GROUPS})
          AND profile_id = ?
          AND segment_id = ?
        ORDER BY `#{escape(by)}` #{escape(order)}, name DESC
        LIMIT ?
        OFFSET ?
      ].squish, lookback, lookback, profile_id, lookback, lookback, profile_id, lookback, lookback,
        profile_id, lookback, profile_id, display_trait, profile_id, segment_id, limit, offset).to_a
    end

    def segment_accounts_with_group_scoped_name(profile_id:, display_trait:, segment_id:, lookback:, limit: 50, offset: 0, order: 'DESC', by: 'score', **options)
      event_map = weighted_event_map(profile_id).to_a

      user_aggs = event_map.map do |id, name|
        ", SUM(IF(event_id = #{id} AND days_since_epoch >= #{today} - #{escape(lookback)}, count, 0)) AS event_#{id}_counts"
      end

      group_aggs = event_map.each_with_index.map do |(id, name), i|
        ", SUM(event_#{id}_counts) AS `#{escape(name)}`"
      end

      query(%[
        SELECT
          tv.value AS name,
          group_scores.*,
          segment_current_groups.group_id AS id
        FROM segment_current_groups
        LEFT JOIN (
          SELECT
            group_id AS id,
            AVG(IF(score > 0, score, NULL)) AS score,
            AVG(IF(score_yesterday > 0, score_yesterday, NULL)) AS score_yesterday,
            AVG(IF(score_last_period > 0, score_last_period, NULL)) AS score_last_period,
            AVG(IF(score > 0, score, NULL)) - AVG(IF(score_yesterday > 0, score_yesterday, NULL)) AS score_change
            #{group_aggs.join(' ')}
          FROM user_groups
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
              #{user_aggs.join(' ')}
            FROM user_event_scores_by_day
            WHERE days_since_epoch >= #{today} - ? * 2
              AND days_since_epoch < #{today}
              AND profile_id = ?
            GROUP BY user_id
          ) user_scores USING (user_id)
          WHERE user_groups.user_id NOT IN (#{BLACKLISTED_USERS})
          GROUP BY group_id
        ) group_scores ON group_scores.id = segment_current_groups.group_id
        LEFT JOIN group_trait_values gtv
          ON gtv.group_id = segment_current_groups.group_id
         AND gtv.trait_id = (SELECT id FROM group_traits WHERE name = ?)
        LEFT JOIN trait_values tv ON tv.id = last_value_id
        WHERE segment_id = ?
          AND profile_id = ?
          AND group_scores.id NOT IN (#{BLACKLISTED_GROUPS})
        ORDER BY `#{escape(by)}` #{escape(order)}, name DESC
        LIMIT ?
        OFFSET ?
      ].squish, lookback, lookback, profile_id, lookback, lookback, profile_id, lookback, lookback,
        profile_id, lookback, profile_id, display_trait, segment_id, profile_id, limit, offset).to_a
    end

    def segments_by_user(user_id, profile_id)
      query(%[
        SELECT GROUP_CONCAT(segment_id) as segments
        FROM segment_current_users
        WHERE user_id = ? AND profile_id = ?
      ].squish, user_id, profile_id).to_a.first&.send(:[], 'segments')&.split(',').to_a
    end

    def segment_ids_by_group(group_id, profile_id)
      query(%[
        SELECT segment_id as segment
        FROM segment_current_groups
        WHERE group_id = ? AND profile_id = ?
      ].squish, group_id, profile_id).to_a.map { |record| record['segment'] }
    end

    def preview_user_segment(profile_id:, subquery:, order: 'DESC', limit: 50, offset: 0, lookback: 7, **options)
      query(%[
        SELECT
          users.id,
          tracking_id,
          tv.value AS email,
          IFNULL(score, 0) AS score,
          IFNULL(score_yesterday, 0) AS score_yesterday,
          IFNULL(score_last_period, 0) AS score_last_period,
          IFNULL(score - score_yesterday, 0) AS score_change
        FROM users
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
        ) AS scores ON scores.user_id = users.id
        LEFT JOIN user_trait_values utv
           ON utv.user_id = users.id
          AND utv.trait_id = (SELECT id FROM user_traits WHERE name = 'email')
        LEFT JOIN trait_values tv ON tv.id = last_value_id
        WHERE users.id IN (#{subquery})
        ORDER BY score #{escape(order)}
        LIMIT ?
        OFFSET ?
      ].squish, lookback, lookback, profile_id, lookback, lookback, profile_id, lookback, lookback,
        profile_id, lookback, profile_id, limit, offset).to_a
    end

    def preview_account_segment(trait_scope:, **options)
      if trait_scope == 'group'
        preview_account_segment_with_group_scoped_name(**options)
      else
        preview_account_segment_with_user_scoped_name(**options)
      end
    end

    def preview_account_segment_with_group_scoped_name(profile_id:, display_trait:, subquery:, order: 'DESC', limit: 50, offset: 0, lookback: 7)
      query(%[
        SELECT
          tv.value AS name,
          group_scores.*
        FROM (
          SELECT
            group_id AS id,
            AVG(IF(score > 0, score, NULL)) AS score,
            AVG(IF(score_yesterday > 0, score_yesterday, NULL)) AS score_yesterday,
            AVG(IF(score_last_period > 0, score_last_period, NULL)) AS score_last_period,
            AVG(IF(score > 0, score, NULL)) - AVG(IF(score_yesterday > 0, score_yesterday, NULL)) AS score_change
          FROM user_groups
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
          WHERE group_id IN (#{subquery})
          GROUP BY group_id
        ) group_scores
        LEFT JOIN group_trait_values gtv
          ON gtv.group_id = group_scores.id
         AND gtv.trait_id = (SELECT id FROM group_traits WHERE name = ?)
        LEFT JOIN trait_values tv ON tv.id = last_value_id
        ORDER BY score #{escape(order)}
        LIMIT ?
        OFFSET ?
      ].squish, lookback, lookback, profile_id, lookback, lookback, profile_id, lookback, lookback,
        profile_id, lookback, profile_id, display_trait, limit, offset).to_a
    end

    def preview_account_segment_with_user_scoped_name(profile_id:, display_trait:, subquery:, order: 'DESC', limit: 50, offset: 0, lookback: 7)
      query(%[
        SELECT
          group_id AS id,
          MIN(tv.value) AS name,
          AVG(IF(score > 0, score, NULL)) AS score,
          AVG(IF(score_yesterday > 0, score_yesterday, NULL)) AS score_yesterday,
          AVG(IF(score_last_period > 0, score_last_period, NULL)) AS score_last_period,
          AVG(IF(score > 0, score, NULL)) - AVG(IF(score_yesterday > 0, score_yesterday, NULL)) AS score_change
        FROM user_groups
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
          ON utv.user_id = user_groups.user_id
         AND utv.trait_id = (SELECT id FROM user_traits WHERE name = ?)
        LEFT JOIN trait_values tv ON tv.id = last_value_id
        WHERE group_id IN (#{subquery})
        GROUP BY group_id
        ORDER BY score #{escape(order)}
        LIMIT ?
        OFFSET ?
      ].squish, lookback, lookback, profile_id, lookback, lookback, profile_id, lookback, lookback,
        profile_id, lookback, profile_id, display_trait, limit, offset).to_a
    end
  end
end
