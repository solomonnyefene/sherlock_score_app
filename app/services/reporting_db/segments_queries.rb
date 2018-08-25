module ReportingDB
  # Methods in the Segments module pertain to querying information about
  # segments, and so the methods here are grouped by domain primarily for
  # organizational purposes rather than with an eye toward re-use or toward
  # defining some interface.  They also rely on the methods defined in
  # ReportingDB::Connection: #query/2, #execute/2, #escape/1, #transaction/1
  module SegmentsQueries
    def segments(profile_id:, lookback:, ids: [], scope:)
      subject = scope == 'user' ? 'user' : 'group'

      query(%[
        SELECT
          segment_id,
          COUNT(#{subject}_id) AS count,
          AVG(score_today) AS average_score
        FROM segment_current_#{subject}s
        LEFT JOIN current_#{subject}_score_trends_#{lookback}d USING (profile_id, #{subject}_id)
        WHERE profile_id = ?
        AND segment_id IN (#{escape(ids.join(', '))})
        GROUP BY segment_id
      ].squish, profile_id).to_a
    end

    def subjects_in_segment(scope, sql)
      subject_id = scope == 'user' ? 'user_id' : 'group_id'

      query(sql).map { |result| result[subject_id] }
    end

    def segment_subjects(scope:, **args)
      if scope == 'account'
        segment_accounts(**args)
      else
        segment_users(**args)
      end
    end

    def count_segment_subjects(scope:, profile_id:, segment_id:, **options)
      subject = scope == 'account' ? 'group' : 'user'

      query(%[
        SELECT COUNT(*) AS count
        FROM segment_current_#{subject}s
        WHERE profile_id = ?
          AND segment_id = ?
          AND #{subject}_id NOT IN (SELECT #{subject}_id FROM user_blacklist)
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
          FROM user_event_profile_scores
          WHERE days_ago < ? AND profile_id = ?
          GROUP BY user_id
        ) user_scores ON user_scores.user_id = segment_current_users.user_id
        WHERE segment_current_users.user_id NOT IN (SELECT user_id FROM user_blacklist)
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
        ", SUM(IF(event_id = #{id} AND days_ago < #{escape(lookback)}, count, 0)) AS `#{escape(name)}`"
      end

      query(%[
        SELECT
          scores.user_id AS id,
          tv.value AS email,
          score - score_last_period AS score_change,
          scores.*
        FROM segment_current_users
        LEFT JOIN (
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
        ) scores ON scores.user_id = segment_current_users.user_id
        INNER JOIN user_trait_values utv
           ON utv.user_id = segment_current_users.user_id
          AND utv.trait_id = (SELECT id FROM traits WHERE name = 'email' AND scope = 'user')
        INNER JOIN trait_values tv ON tv.id = last_value_id
        WHERE segment_id = ?
          AND profile_id = ?
          AND segment_current_users.user_id NOT IN (SELECT user_id FROM user_blacklist)
        ORDER BY `#{escape(by)}` #{escape(order)}, email DESC
        LIMIT ?
        OFFSET ?
      ].squish, lookback, lookback, profile_id, lookback, lookback, profile_id, lookback, lookback, lookback,
        profile_id, lookback, profile_id, segment_id, profile_id, limit, offset).to_a
    end

    def segment_account_summary(profile_id:, lookback:, limit: 50, offset: 0, order: 'DESC', by: 'average_score', **options)
      query(%[
        SELECT
          segment_id,
          COUNT(segment_current_groups.group_id) as count,
          IFNULL(AVG(score), 0) as average_score
        FROM segment_current_groups
        LEFT JOIN (
          SELECT
            group_id,
            AVG(score) AS score
          FROM user_groups
          LEFT JOIN (
            SELECT
              user_id,
              1 - EXP(SUM(score)
                      * (SELECT -lambda FROM score_parameters
                         WHERE duration = ?
                         AND profile_id = ?))
                AS score
            FROM user_event_profile_scores
            WHERE days_ago < ? AND profile_id = ?
            GROUP BY user_id
          ) user_scores USING (user_id)
          WHERE user_groups.user_id NOT IN (SELECT user_id FROM user_blacklist)
          GROUP BY group_id
        ) group_scores ON group_scores.group_id = segment_current_groups.group_id
        WHERE segment_current_groups.group_id NOT IN (SELECT group_id FROM group_blacklist)
          AND profile_id = ?
        #{options[:segment_id] ? "AND segment_id = #{escape(options[:segment_id])}" : ''}
        GROUP BY segment_id
        ORDER BY `#{escape(by)}` #{escape(order)}
        LIMIT ?
        OFFSET ?
      ].squish, lookback, profile_id, lookback, profile_id, profile_id, limit, offset).to_a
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
        ", SUM(IF(event_id = #{id} AND days_ago < #{escape(lookback)}, count, 0)) AS event_#{id}_counts"
      end

      group_aggs = event_map.each_with_index.map do |(id, name), i|
        ", SUM(event_#{id}_counts) AS `#{escape(name)}`"
      end

      query(%[
        SELECT
          group_scores.*
        FROM segment_current_groups
        LEFT JOIN (
          SELECT
            group_id AS id,
            MIN(tv.value) AS name,
            AVG(score) AS score,
            AVG(score_yesterday) AS score_yesterday,
            AVG(score_last_period) AS score_last_period,
            AVG(score) - AVG(score_last_period) AS score_change
            #{group_aggs.join(' ')}
          FROM user_groups
          LEFT JOIN (
            SELECT
              user_event_profile_scores.user_id,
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
              #{user_aggs.join(' ')}
            FROM user_event_profile_scores
            WHERE days_ago < ? * 2 AND profile_id = ?
            GROUP BY user_id
          ) user_scores USING (user_id)
          LEFT JOIN user_trait_values utv
            ON utv.user_id = user_groups.user_id
           AND utv.trait_id = (SELECT id FROM traits WHERE name = ? AND scope = 'user')
          LEFT JOIN trait_values tv ON tv.id = last_value_id
          WHERE user_groups.user_id NOT IN (SELECT user_id FROM user_blacklist)
          GROUP BY group_id
        ) group_scores ON group_scores.id = segment_current_groups.group_id
        WHERE segment_current_groups.group_id NOT IN (SELECT group_id FROM group_blacklist)
          AND profile_id = ?
          AND segment_id = ?
        ORDER BY `#{escape(by)}` #{escape(order)}, name DESC
        LIMIT ?
        OFFSET ?
      ].squish, lookback, lookback, profile_id, lookback, lookback, profile_id, lookback, lookback, lookback,
        profile_id, lookback, profile_id, display_trait, profile_id, segment_id, limit, offset).to_a
    end

    def segment_accounts_with_group_scoped_name(profile_id:, display_trait:, segment_id:, lookback:, limit: 50, offset: 0, order: 'DESC', by: 'score', **options)
      event_map = weighted_event_map(profile_id).to_a

      user_aggs = event_map.map do |id, name|
        ", SUM(IF(event_id = #{id} AND days_ago < #{escape(lookback)}, count, 0)) AS event_#{id}_counts"
      end

      group_aggs = event_map.each_with_index.map do |(id, name), i|
        ", SUM(event_#{id}_counts) AS `#{escape(name)}`"
      end

      query(%[
        SELECT
          tv.value AS name,
          group_scores.*
        FROM segment_current_groups
        LEFT JOIN (
          SELECT
            group_id AS id,
            AVG(score) AS score,
            AVG(score_yesterday) AS score_yesterday,
            AVG(score_last_period) AS score_last_period,
            AVG(score) - AVG(score_last_period) AS score_change
            #{group_aggs.join(' ')}
          FROM user_groups
          LEFT JOIN (
            SELECT
              user_event_profile_scores.user_id,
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
              #{user_aggs.join(' ')}
            FROM user_event_profile_scores
            WHERE days_ago < ? * 2 AND profile_id = ?
            GROUP BY user_id
          ) user_scores USING (user_id)
          WHERE user_groups.user_id NOT IN (SELECT user_id FROM user_blacklist)
          GROUP BY group_id
        ) group_scores ON group_scores.id = segment_current_groups.group_id
        LEFT JOIN group_trait_values gtv
          ON gtv.group_id = segment_current_groups.group_id
         AND gtv.trait_id = (SELECT id FROM traits WHERE name = ? AND scope = 'group')
        LEFT JOIN trait_values tv ON tv.id = last_value_id
        WHERE segment_id = ?
          AND profile_id = ?
          AND group_scores.id NOT IN (SELECT group_id FROM group_blacklist)
        ORDER BY `#{escape(by)}` #{escape(order)}, name DESC
        LIMIT ?
        OFFSET ?
      ].squish, lookback, lookback, profile_id, lookback, lookback, profile_id, lookback, lookback, lookback,
        profile_id, lookback, profile_id, display_trait, segment_id, profile_id, limit, offset).to_a
    end

    def segments_by_user(user_id, profile_id)
      query(%[
        SELECT GROUP_CONCAT(segment_id) as segments
        FROM segment_current_users
        WHERE user_id = ? AND profile_id = ?
      ].squish, user_id, profile_id).to_a
    end

    def preview_user_segment(profile_id:, subjects: [], order: 'DESC', limit: 50, offset: 0, lookback: 7, **options)
      query(%[
        SELECT
          users.id,
          tv.value AS email,
          IFNULL(score, 0) AS score,
          IFNULL(score_yesterday, 0) AS score_yesterday,
          IFNULL(score_last_period, 0) AS score_last_period,
          IFNULL(score - score_last_period, 0) AS score_change
        FROM users
        LEFT JOIN (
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
          FROM user_event_profile_scores
          WHERE days_ago < ? * 2
            AND profile_id = ?
          GROUP BY user_id
        ) AS scores ON scores.user_id = users.id
        INNER JOIN user_trait_values utv
           ON utv.user_id = users.id
          AND utv.trait_id = (SELECT id FROM traits WHERE name = 'email' AND scope = 'user')
        INNER JOIN trait_values tv ON tv.id = last_value_id
        WHERE users.id IN (#{escape(subjects.join(', '))})
        ORDER BY score #{escape(order)}
        LIMIT ?
        OFFSET ?
      ].squish, lookback, lookback, profile_id, lookback, lookback, profile_id, lookback, lookback, lookback,
        profile_id, lookback, profile_id, limit, offset).to_a
    end

    def preview_account_segment(trait_scope:, **options)
      if trait_scope == 'group'
        preview_account_segment_with_group_scoped_name(**options)
      else
        preview_account_segment_with_user_scoped_name(**options)
      end
    end

    def preview_account_segment_with_group_scoped_name(profile_id:, display_trait:, subjects: [], order: 'DESC', limit: 50, offset: 0, lookback: 7)
      query(%[
        SELECT
          tv.value AS name,
          group_scores.*
        FROM (
          SELECT
            group_id AS id,
            AVG(score) AS score,
            AVG(score_yesterday) AS score_yesterday,
            AVG(score_last_period) AS score_last_period,
            AVG(score) - AVG(score_last_period) AS score_change
          FROM user_groups
          LEFT JOIN (
            SELECT
              user_event_profile_scores.user_id,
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
            FROM user_event_profile_scores
            WHERE days_ago < ? * 2 AND profile_id = ?
            GROUP BY user_id
          ) user_scores USING (user_id)
          WHERE user_groups.user_id NOT IN (SELECT user_id FROM user_blacklist)
            AND group_id IN (#{escape(subjects.join(', '))})
          GROUP BY group_id
        ) group_scores
        LEFT JOIN group_trait_values gtv
          ON gtv.group_id = group_scores.id
         AND gtv.trait_id = (SELECT id FROM traits WHERE name = ? AND scope = 'group')
        LEFT JOIN trait_values tv ON tv.id = last_value_id
        ORDER BY score #{escape(order)}
        LIMIT ?
        OFFSET ?
      ].squish, lookback, lookback, profile_id, lookback, lookback, profile_id, lookback, lookback, lookback,
        profile_id, lookback, profile_id, display_trait, limit, offset).to_a
    end

    def preview_account_segment_with_user_scoped_name(profile_id:, display_trait:, subjects: [], order: 'DESC', limit: 50, offset: 0, lookback: 7)
      query(%[
        SELECT
          group_id AS id,
          MIN(tv.value) AS name,
          IFNULL(AVG(score), 0) AS score,
          IFNULL(AVG(score_yesterday), 0) AS score_yesterday,
          IFNULL(AVG(score_last_period), 0) AS score_last_period,
          IFNULL(AVG(score) - AVG(score_last_period), 0) AS score_change
        FROM user_groups
        LEFT JOIN (
          SELECT
            user_event_profile_scores.user_id,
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
          FROM user_event_profile_scores
          WHERE days_ago < ? * 2 AND profile_id = ?
          GROUP BY user_id
        ) user_scores USING (user_id)
        LEFT JOIN user_trait_values utv
          ON utv.user_id = user_groups.user_id
         AND utv.trait_id = (SELECT id FROM traits WHERE name = ? AND scope = 'user')
        LEFT JOIN trait_values tv ON tv.id = last_value_id
        WHERE group_id IN (#{escape(subjects.join(', '))})
        GROUP BY group_id
        ORDER BY score #{escape(order)}
        LIMIT ?
        OFFSET ?
      ].squish, lookback, lookback, profile_id, lookback, lookback, profile_id, lookback, lookback, lookback,
        profile_id, lookback, profile_id, display_trait, limit, offset).to_a
    end
  end
end
