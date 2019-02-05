module ReportingDB
  module GroupQueries
    include Snippets

    def groups(profile_id:, display_trait:, trait_scope:, by: 'score', order:'DESC', limit: 50, offset: 0, segment_id: nil, active_groups: false, group_id: nil)
      ::Query::Factory.new(self).groups(
        profile_groups_only: true,
        profile_id: profile_id,
        group_id: group_id,
        respect_group_blacklist: group_id.nil?,
        segment_id: segment_id,
        active: active_groups,
        name_trait: display_trait,
        name_trait_scope: trait_scope,
        timezone: @timezone,
        include: {
          id: true,
          tracking_id: true,
          name: true,
          total_score: true,
          total_users: true,
          active_users: true,
          active_user_percentage: true,
          segments: true,
          score: true,
          score_yesterday: true,
          score_last_period: true,
          score_change: true
        },
        order_by: by,
        desc: order.casecmp('desc').zero?,
        limit: limit,
        offset: offset
      ).all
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
      ::Query::Factory.new(self).groups(
        profile_groups_only: false,
        profile_id: profile_id,
        name_trait: display_trait,
        name_trait_scope: trait_scope,
        respect_blacklist: false,
        matches: query,
        timezone: @timezone,
        include: {
          id: true,
          tracking_id: true,
          name: true,
          active_users: true,
          score: true
        },
        order_by: 'score',
        desc: true,
        limit: limit
      ).all
    end

    def group_adoption_rate(profile_id, group_id, lookback)
      ::Query::Factory.new(self).groups(
        profile_groups_only: false,
        profile_id: profile_id,
        group_id: group_id,
        adoption_lookback: lookback.to_i,
        timezone: @timezone,
        respect_group_blacklist: false,
        include: {
          scoring_profile_events: true,
          overall_scored_events: true,
          recently_scored_events: true
        }
      ).first || {
        scoring_profile_events: 0,
        overall_scored_events: 0,
        recently_scored_events: 0
      }
    end

    def group_stats(profile_id, lookback, segment_id: nil, active_groups: false)
      ::Query::Factory.new(self).group_summary(
        profile_groups_only: true,
        profile_id: profile_id,
        segment_id: segment_id,
        active: active_groups,
        adoption_lookback: lookback.to_i,
        timezone: @timezone,
        include: {
          total_groups: true,
          active_groups: true,
          active_groups_yesterday: true,
          avg_score: true,
          avg_score_yesterday: true,
          avg_total_score: true,
          avg_total_score_yesterday: true,
          avg_active_users: true,
          avg_active_users_yesterday: true,
          avg_active_users_percentage: true,
          avg_active_users_percentage_yesterday: true,
          avg_adoption_rate: true,
          avg_overall_adoption_rate: true
        }
      ).map do |row|
        # FIXME
        row['avg_total_score'] *= 100
        row['avg_total_score_yesterday'] *= 100
        row
      end.first
    end

    def group_name(group_id:, display_trait:, trait_scope:)
      ::Query::Factory.new(self).groups(
        profile_groups_only: false,
        group_id: group_id,
        name_trait: display_trait,
        name_trait_scope: trait_scope,
        respect_group_blacklist: false,
        include: {
          name: true
        }
      ).pluck_first('name')
    end

    def count_groups(profile_id:, segment_id: nil, active_groups: false)
      ::Query::Factory.new(self).group_summary(
        profile_groups_only: true,
        profile_id: profile_id,
        segment_id: segment_id,
        active: active_groups,
        timezone: @timezone,
        include: {
          total_groups: true
        }
      ).pluck_first('total_groups')
    end

    def top_groups_by_event(event_id:, profile_id:, display_trait:, trait_scope:, lookback: 7, limit: 20)
      ::Query::Factory.new(self).groups(
        profile_groups_only: true,
        profile_id: profile_id,
        name_trait: display_trait,
        name_trait_scope: trait_scope,
        event_id: event_id,
        event_lookback: lookback.to_i,
        timezone: @timezone,
        include: {
          id: true,
          name: true,
          event_count: true,
          score: true,
          score_yesterday: true,
          score_last_period: true,
          score_change: true
        },
        order_by: 'event_count',
        desc: true,
        limit: limit
      ).map do |row|
        # FIXME
        row['count'] = row.delete('event_count')
        row
      end
    end

    def count_active_users_for_group(group_id, profile_id)
      ::Query::Factory.new(self).groups(
        profile_groups_only: true,
        profile_id: profile_id,
        group_id: group_id,
        respect_group_blacklist: false,
        timezone: @timezone,
        include: {
          active_users: true
        }
      ).pluck_first('active_users') || 0
    end

    def count_total_users_for_group(group_id, profile_id)
      ::Query::Factory.new(self).groups(
        profile_groups_only: true,
        profile_id: profile_id,
        group_id: group_id,
        respect_group_blacklist: false,
        include: {
          profile_users: true
        }
      ).pluck_first('profile_users') || 0
    end

    def group_first_seen(group_id)
      ::Query::Factory.new(self).groups(
        profile_groups_only: false,
        respect_group_blacklist: false,
        group_id: group_id,
        include: {
          first_seen: true
        }
      ).pluck_first('first_seen')
    end

    def group_last_seen(group_id, profile_id)
      ::Query::Factory.new(self).groups(
        profile_groups_only: false,
        profile_id: profile_id,
        group_id: group_id,
        respect_group_blacklist: false,
        include: {
          last_seen: true
        }
      ).pluck_first('last_seen')
    end

    def top_accounts(profile_id, display_trait:, trait_scope:, limit: 10, **_options)
      ::Query::Factory.new(self).groups(
        profile_groups_only: true,
        profile_id: profile_id,
        name_trait: display_trait,
        name_trait_scope: trait_scope,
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
  end
end
