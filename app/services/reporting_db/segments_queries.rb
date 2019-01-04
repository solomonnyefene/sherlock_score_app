module ReportingDB
  module SegmentsQueries
    include Snippets

    def segment_account_info(profile_id)
      # FIXME: omit groups where all of the users are blacklisted?
      query(%[
        SELECT
          segment_id AS id,
          COUNT(*) AS count
        FROM segment_current_groups
        WHERE group_id NOT IN (#{BLACKLISTED_GROUPS})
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
        WHERE user_id NOT IN (#{BLACKLISTED_USERS})
          AND user_id NOT IN (#{BLACKLISTED_GROUP_USERS})
          AND profile_id = ?
        GROUP BY segment_id
      ], profile_id).to_a.map { |segment| [segment['id'], segment] }.to_h
    end

    def segments_by_user(user_id, profile_id)
      query(%[
        SELECT segment_id as segment
        FROM segment_current_users
        WHERE user_id = ? AND profile_id = ?
      ], user_id, profile_id).to_a.map { |record| record['segment'] }
    end

    def segments_by_group(group_id, profile_id)
      query(%[
        SELECT segment_id as segment
        FROM segment_current_groups
        WHERE group_id = ? AND profile_id = ?
      ], group_id, profile_id).to_a.map { |record| record['segment'] }
    end

    def preview_user_segment(profile_id:, subquery:, limit: 50, **_options)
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
        LEFT JOIN user_calculations c ON users.id = c.user_id AND c.profile_id = ?
        LEFT JOIN user_trait_values utv
           ON utv.user_id = users.id
          AND utv.trait_id = (SELECT id FROM user_traits WHERE name = 'email')
        LEFT JOIN trait_values tv ON tv.id = last_value_id
        WHERE users.id IN (#{subquery})
          AND users.id NOT IN (#{BLACKLISTED_USERS})
          AND users.id NOT IN (#{BLACKLISTED_GROUP_USERS})
        ORDER BY score DESC
        LIMIT ?
      ], profile_id, limit).to_a
    end

    def preview_account_segment(profile_id:, display_trait:, trait_scope:, subquery:, limit: 50, **_options)
      # FIXME: should a group be included if all its users are blacklisted (and given a score of zero)?
      query(%[
        SELECT
          user_groups.group_id AS id,
          MIN(#{trait_scope}_name.last_value) AS name,
          AVG(IF(score > 0, score, NULL)) AS score,
          AVG(IF(score_yesterday > 0, score_yesterday, NULL)) AS score_yesterday,
          AVG(IF(score_last_period > 0, score_last_period, NULL)) AS score_last_period,
          IFNULL(AVG(IF(score > 0, score, NULL)), 0) - IFNULL(AVG(IF(score_yesterday > 0, score_yesterday, NULL)), 0) AS score_change
        FROM user_groups
        LEFT JOIN user_calculations c ON c.user_id = user_groups.user_id AND c.profile_id = ?
        LEFT JOIN user_traits_with_values user_name
          ON user_name.user_id = user_groups.user_id
         AND user_name.trait_name = ?
        LEFT JOIN group_traits_with_values group_name
          ON group_name.group_id = user_groups.group_id
         AND group_name.trait_name = ?
        WHERE user_groups.group_id IN (#{subquery})
          AND user_groups.user_id NOT IN (#{BLACKLISTED_USERS})
          AND user_groups.group_id NOT IN (#{BLACKLISTED_GROUPS})
        GROUP BY user_groups.group_id
        ORDER BY score DESC
        LIMIT ?
      ], profile_id, display_trait, display_trait, limit).to_a
    end
  end
end
