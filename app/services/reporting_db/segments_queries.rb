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
      Query::Factory.new(self).groups(
        # FIXME: should a group be included if it's empty or all its users are blacklisted?
        # profile_groups_only: false,
        profile_id: profile_id,
        name_trait: display_trait,
        name_trait_scope: trait_scope,
        semijoin: subquery,
        include: {
          id: true,
          name: true,
          score: true,
          score_yesterday: true,
          score_last_period: true,
          score_change: true
        },
        order_by: 'score',
        desc: true,
        limit: limit
      ).all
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
