module ReportingDB
  module UserQueries
    include Snippets

    def users(profile_id:, by: 'score', order: 'DESC', limit: 50, offset: 0, segment_id: nil, active_users: false, user_id: nil, group_id: nil)
      ::Query::Factory.new(self).users(
        profile_users_only: true,
        profile_id: profile_id,
        segment_id: segment_id,
        group_id: group_id,
        respect_group_blacklist: group_id.nil?,
        user_id: user_id,
        respect_blacklist: user_id.nil?,
        active: active_users,
        timezone: @timezone,
        include: {
          id: true,
          tracking_id: true,
          score: true,
          score_yesterday: true,
          score_last_period: true,
          score_change: true,
          first_seen: true,
          last_seen: true,
          name: true,
          email: true,
          display_name: true
        },
        order_by: by,
        desc: order.casecmp('desc').zero?,
        limit: limit,
        offset: offset
      ).all
    end

    def user_search(query, profile_id, limit: 5)
      ::Query::Factory.new(self).users(
        profile_users_only: false,
        profile_id: profile_id,
        matches: query,
        respect_blacklist: false,
        include: {
          id: true,
          tracking_id: true,
          score: true,
          score_change: true,
          name: true,
          email: true
        },
        order_by: 'score',
        desc: true,
        limit: limit
      ).all
    end

    def user_adoption_rate(profile_id, user_id, lookback)
      ::Query::Factory.new(self).users(
        profile_users_only: false,
        profile_id: profile_id,
        user_id: user_id,
        respect_blacklist: false,
        adoption_lookback: lookback,
        timezone: @timezone,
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

    def user_stats(profile_id, lookback, segment_id: nil, active_users: false)
      ::Query::Factory.new(self).user_summary(
        profile_users_only: true,
        profile_id: profile_id,
        adoption_lookback: lookback,
        segment_id: segment_id,
        active: active_users,
        timezone: @timezone,
        include: {
          active_users: true,
          active_users_yesterday: true,
          avg_score: true,
          avg_score_yesterday: true,
          avg_unique_events: true,
          avg_overall_adoption_rate: true,
          avg_adoption_rate: true
        }
      ).first
    end

    def count_users(profile_id:, segment_id: nil, active_users: false, group_id: nil)
      ::Query::Factory.new(self).user_summary(
        profile_users_only: true,
        profile_id: profile_id,
        segment_id: segment_id,
        group_id: group_id,
        active: active_users,
        timezone: @timezone,
        include: {
          total_users: true
        }
      ).pluck_first('total_users')
    end

    def count_new_users(profile_id:, segment_id: nil)
      ::Query::Factory.new(self).user_summary(
        profile_users_only: true,
        profile_id: profile_id,
        segment_id: segment_id,
        timezone: @timezone,
        include: {
          new_users_today: true
        }
      ).pluck_first('new_users_today')
    end

    def new_users(profile_id, lookback)
      query(%[
        SELECT
          users.id AS id,
          IFNULL(score, 0) AS score,
          IFNULL(score_change, 0) AS score_change,
          name.last_value AS name,
          email.last_value AS email,
          users.tracking_id AS tracking_id,
          COALESCE(name.last_value, email.last_value, users.tracking_id) AS display_name
        FROM users
        INNER JOIN profile_users ON (users.id = profile_users.user_id)
        LEFT JOIN user_calculations USING (user_id, profile_id)
        LEFT JOIN user_traits_with_values name ON users.id = name.user_id AND name.trait_name = 'name'
        LEFT JOIN user_traits_with_values email ON users.id = email.user_id AND email.trait_name = 'email'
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
        LIMIT 5
      ], profile_id, lookback).to_a
    end
  end
end
