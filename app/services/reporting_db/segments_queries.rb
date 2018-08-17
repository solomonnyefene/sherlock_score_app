module ReportingDB
  # Methods in the Segments module pertain to querying information about
  # segments, and so the methods here are grouped by domain primarily for
  # organizational purposes rather than with an eye toward re-use or toward
  # defining some interface.  They also rely on the methods defined in
  # ReportingDB::Connection: #query/2, #execute/2, #escape/1, #transaction/1
  module SegmentsQueries
    def subjects_in_segment(scope, sql)
      query(sql).map { |result| result[scope === "user" ? "user_id" : "group_id"] }
    end

    def segment_subjects(scope:, **args)
      if scope == "account"
        segment_accounts(**args)
      else
        segment_users(**args)
      end
    end


    def segment_subject_summary(scope:, **args)
      if scope == "account"
        segment_account_summary(**args)
      else
        segment_user_summary(**args)
      end
    end

    def segment_user_summary(profile_id:, segment_id:, lookback:)
      query(%[
        SELECT
          COUNT(user_id) as count,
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
          HAVING SUM(score) > 0
        ) user_scores USING (user_id)
        WHERE segment_id = ?
          AND user_scores.user_id NOT IN (SELECT user_id FROM user_blacklist)
      ].squish, lookback, profile_id, lookback, profile_id, segment_id).to_a.first
    end

    def segment_users(profile_id:, segment_id:, lookback:, limit:, offset:, order:, by:)
      cases = weighted_event_map(profile_id).map do |id, name|
        ", SUM(IF(event_id = #{id} AND days_ago < #{escape(lookback)}, count, 0)) AS `#{escape(name)}`"
      end

      query(%[
        SELECT
          scores.user_id AS id,
          tv.value AS email,
          scores.*,
          score - score_last_period AS score_change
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
        ) AS scores USING (user_id)
        INNER JOIN user_trait_values utv
          ON utv.user_id = segment_current_users.user_id AND utv.trait_id = (SELECT id FROM traits WHERE name = 'email')
        INNER JOIN trait_values tv ON tv.id = last_value_id
        WHERE segment_id = ?
          AND segment_current_users.user_id NOT IN (SELECT user_id FROM user_blacklist)
        ORDER BY `#{escape(by)}` #{escape(order)}, email DESC
        LIMIT ?
        OFFSET ?
      ].squish, lookback, lookback, profile_id, lookback, lookback, profile_id, lookback, lookback, lookback,
        profile_id, lookback, profile_id, segment_id, limit, offset).to_a
    end

    def segment_account_summary(profile_id:, segment_id:, lookback:)
      query(%[
        SELECT
          COUNT(group_id) as count,
          AVG(score) as average_score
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
            HAVING SUM(score) > 0
          ) user_scores USING (user_id)
          WHERE user_scores.user_id NOT IN (SELECT user_id FROM user_blacklist)
          GROUP BY group_id
        ) group_scores USING (group_id)
        WHERE segment_id = ?
          AND group_scores.group_id NOT IN (SELECT group_id FROM group_blacklist)
      ].squish, lookback, profile_id, lookback, profile_id, segment_id).to_a.first
    end

    def segment_accounts(profile_id:, segment_id:, lookback:, limit:, offset:, order:, by:)
      event_map = weighted_event_map(profile_id).to_a

      user_aggs = event_map.map do |id, name|
        ", SUM(IF(event_id = #{id} AND days_ago < #{escape(lookback)}, count, 0)) AS event_#{id}_counts"
      end

      group_aggs = event_map.each_with_index.map do |(id, name), i|
        ", SUM(event_#{id}_counts) AS `#{escape(name)}`"
      end

      query(%[
        SELECT
          'FIXME' AS name,
          'FIXME' AS email,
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
              #{user_aggs.join(' ')}
            FROM user_event_profile_scores
            WHERE days_ago < ? * 2 AND profile_id = ?
            GROUP BY user_id
          ) user_scores USING (user_id)
          WHERE user_scores.user_id NOT IN (SELECT user_id FROM user_blacklist)
          GROUP BY group_id
        ) group_scores ON segment_current_groups.group_id = group_scores.id
        WHERE segment_id = ?
          AND id NOT IN (SELECT group_id FROM group_blacklist)
        ORDER BY `#{escape(by)}` #{escape(order)}, email DESC
        LIMIT ?
        OFFSET ?
      ].squish, lookback, lookback, profile_id, lookback, lookback, profile_id, lookback, lookback, lookback,
        profile_id, lookback, profile_id, segment_id, limit, offset).to_a
    end

    def segments_by_user(user_id, profile_id)
      query(%[
        SELECT *
        FROM users_segments
        WHERE user_id = ?
        AND profile_id = ?
      ].squish, user_id, profile_id).to_a
    end

    def preview_user_segment(profile_id:, subjects: [], order: 'DESC', limit: 50, offset: 0, lookback: 7)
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
            SELECT id FROM traits WHERE name = 'email' AND scope = "user"
          )
        WHERE score_table.user_id IN (#{escape(subjects.join(', '))})
        AND profile_id = ?
        ORDER BY score #{order}
        LIMIT ?
        OFFSET ?
      ].squish, profile_id, limit, offset).to_a
    end

    def preview_account_segment(profile_id:, subjects: [], order: 'DESC', limit: 50, offset: 0, lookback: 7)
      query(%[
        SELECT
          score_table.group_id as id,
          utrvs.last_value as group_name,
          score_table.score_today as score,
          score_table.score_yesterday as score_yesterday,
          score_table.score_#{lookback}d_ago as score_last_period,
          (score_table.score_today - score_table.score_#{lookback}d_ago) as score_change
        FROM current_group_score_trends_#{lookback}d AS score_table
          JOIN group_traits_resolved_values AS utrvs
          ON utrvs.group_id = score_table.group_id
          AND utrvs.trait_id = (
            SELECT id FROM traits WHERE name = 'name' AND scope = "group"
          )
        WHERE score_table.group_id IN (#{escape(subjects.join(', '))})
            AND profile_id = ?
        ORDER BY score #{order}
        LIMIT ?
        OFFSET ?
      ].squish, profile_id, limit, offset).to_a
    end

    private

    def find_segment(profile_id:, where:, lookback: 7, limit: 50, offset: 0, by: 'score', order: 'DESC')
      cases = weighted_event_map(profile_id).map do |id, name|
        ", SUM(CASE WHEN score_events.event_id = #{id} THEN score_events.event_count ELSE 0 END) AS `#{escape(name)}`"
      end

      query(%[
        SELECT breakdown.*,
          emails.user_id as id,
          emails.user_id as user_id,
          emails.last_value AS email
        FROM user_traits_resolved_values AS emails
        LEFT JOIN (
          SELECT
            scores.score_today as score,
            scores.score_yesterday,
            scores.score_#{lookback}d_ago as score_last_period,
            (scores.score_today - scores.score_#{lookback}d_ago) as score_change,
            score_events.user_id
            #{cases.join(' ')}
          FROM current_user_score_events_#{lookback}d AS score_events
            JOIN current_user_score_trends_#{lookback}d AS scores
              ON scores.user_id = score_events.user_id
            JOIN events
              ON events.id = event_id
          WHERE score_events.profile_id = ? AND scores.profile_id = ?
          GROUP BY 1,2,3,4,5
        ) AS breakdown
        ON emails.user_id = breakdown.user_id
        #{where}
        AND emails.trait_name = 'email'
        ORDER BY `#{escape(by)}` #{escape(order)}, email DESC
        LIMIT ?
        OFFSET ?;
      ].squish, profile_id, profile_id, limit, offset).to_a
    end

  end
end
