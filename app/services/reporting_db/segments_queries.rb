module ReportingDB
  # Methods in the Segments module pertain to querying information about
  # segments, and so the methods here are grouped by domain primarily for
  # organizational purposes rather than with an eye toward re-use or toward
  # defining some interface.  They also rely on the methods defined in
  # ReportingDB::Connection: #query/2, #execute/2, #escape/1, #transaction/1
  module SegmentsQueries
    include Snippets

    def segment_account_info(profile_id)
      query(%[
        SELECT
          segment_id AS id,
          COUNT(DISTINCT group_id) AS count
        FROM segment_current_groups
        WHERE segment_current_groups.group_id NOT IN (#{BLACKLISTED_GROUPS})
          AND profile_id = ?
        GROUP BY segment_id
      ], profile_id).to_a.map { |segment| [segment['id'], segment] }.to_h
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
      ], profile_id).to_a.map { |segment| [segment['id'], segment] }.to_h
    end

    def segments_by_user(user_id, profile_id)
      query(%[
        SELECT GROUP_CONCAT(segment_id) as segments
        FROM segment_current_users
        WHERE user_id = ? AND profile_id = ?
      ], user_id, profile_id).to_a.first&.send(:[], 'segments')&.split(',').to_a
    end

    def segment_ids_by_group(group_id, profile_id)
      query(%[
        SELECT segment_id as segment
        FROM segment_current_groups
        WHERE group_id = ? AND profile_id = ?
      ], group_id, profile_id).to_a.map { |record| record['segment'] }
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
      ], lookback, lookback, profile_id, lookback, lookback, profile_id, lookback, lookback,
        profile_id, lookback, profile_id, limit, offset).to_a
    end

    def preview_account_segment(profile_id:, display_trait:, trait_scope:, subquery:, order: 'DESC', limit: 50, offset: 0, lookback: 7)
      query(%[
        SELECT
          user_groups.group_id AS id,
          MIN(#{trait_scope}_name.last_value) AS name,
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
        LEFT JOIN user_traits_with_values user_name
          ON user_name.user_id = user_groups.user_id
         AND user_name.trait_name = ?
        LEFT JOIN group_traits_with_values group_name
          ON group_name.group_id = user_groups.group_id
         AND group_name.trait_name = ?
        WHERE user_groups.group_id IN (#{subquery})
        GROUP BY user_groups.group_id
        ORDER BY score #{escape(order)}
        LIMIT ?
        OFFSET ?
      ], lookback, lookback, profile_id, lookback, lookback, profile_id, lookback, lookback,
        profile_id, lookback, profile_id, display_trait, display_trait, limit, offset).to_a
    end
  end
end
