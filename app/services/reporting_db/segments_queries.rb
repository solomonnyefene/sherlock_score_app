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
      Query::Factory.new(self).users(
        user_id: user_id,
        profile_id: profile_id,
        include: {
          segments: true
        }
      ).pluck_first('segments').to_s.split(',').map(&:to_i)
    end

    def segments_by_group(group_id, profile_id)
      query(%[
        SELECT segment_id as segment
        FROM segment_current_groups
        WHERE group_id = ? AND profile_id = ?
      ], group_id, profile_id).to_a.map { |record| record['segment'] }
    end

    def preview_user_segment(profile_id:, subquery:, limit: 50, **_options)
      Query::Factory.new(self).users(
        profile_id: profile_id,
        profile_users_only: false,
        semijoin: subquery,
        include: {
          id: true,
          tracking_id: true,
          score: true,
          score_yesterday: true,
          score_last_period: true,
          score_change: true,
          name: true,
          email: true,
          display_name: true
        },
        order_by: 'score',
        desc: true,
        limit: limit
      ).all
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

    def segment_history(scope:, profile_id:, segment_id:, start_timestamp:, end_timestamp:, coalesce:, leeway: 0)
      raise ArgumentError, 'scope must be one of :user, :group' unless %i(user group).include?(scope)

      actual_start = start_timestamp - leeway
      actual_end = end_timestamp + leeway

      results = query(%[
        SELECT event, #{scope}_id id
        FROM #{scope}_segment_history
        WHERE profile_id = ?
          AND segment_id = ?
          AND start_timestamp BETWEEN ? AND ?
          AND end_timestamp BETWEEN ? AND ?
        ORDER BY start_timestamp, id
      ], profile_id, segment_id, actual_start, actual_end, actual_start, actual_end)

      if coalesce
        last_event_by_id = {}
        results.each do |row|
          id = row['id']
          event = row['event'].to_sym

          if (last_event = last_event_by_id[id]) && last_event != event
            last_event_by_id.delete(id)
          else
            last_event_by_id[id] = event
          end
        end

        last_event_by_id.map { |k, v| {event: v, id: k} }.sort_by { |row| row[:id] }
      else
        results.map { |row| { event: row['event'].to_sym, id: row['id'] } }
      end
    end
  end
end
