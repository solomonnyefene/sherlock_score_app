# A dumping ground for queries that don't belong anywhere else
module Query
  class Misc
    include Snippets

    attr_reader :timezone

    PROFILE_TABLES = %w[
      event_weights
      profile_users
      segment_current_users
      segment_previous_users
      segment_current_groups
      segment_previous_groups
      user_segment_history
      group_segment_history
      user_calculations
      user_calculations_over_time
    ].freeze

    def initialize(connection, timezone:, **_)
      @connection = connection
      @timezone = ActiveSupport::TimeZone.new(timezone)
    end

    def delete_score(profile_id)
      @connection.transaction do
        PROFILE_TABLES.each do |table|
          @connection.query("DELETE FROM #{table} WHERE profile_id = ?", profile_id)
        end
      end
    end

    def has_data?
      # note: there can't be traits/events/counts without there first being users/groups
      @connection.query(%(
        SELECT id FROM (
          (SELECT id FROM users LIMIT 1) UNION ALL
          (SELECT id FROM groups LIMIT 1)
        ) x
        LIMIT 1
      )).any?
    end

    def blacklist_user(user_id)
      @connection.query('INSERT IGNORE INTO user_blacklist(user_id) VALUES (?)', user_id)
    end

    def whitelist_user(user_id)
      @connection.query('DELETE FROM user_blacklist WHERE user_id = ?', user_id)
    end

    def blacklist_group(group_id)
      @connection.query('INSERT IGNORE INTO group_blacklist (group_id) VALUES (?)', group_id)
    end

    def whitelist_group(group_id)
      @connection.query('DELETE FROM group_blacklist WHERE group_id = ?', group_id)
    end

    def count_all_users_within_lookback(lookback: 7)
      @connection.query(%[
        SELECT COUNT(DISTINCT user_id)
        FROM user_event_counts_by_day
        WHERE days_since_epoch >= #{today} - ?
          AND days_since_epoch < #{today}
      ], lookback).first.values.first
    end

    def score_over_time_for_user(profile_id, user_id)
      # FIXME: check for off-by-one error
      @connection.query(%[
        SELECT
          #{today} - days_since_epoch - 1 AS days_ago,
          score
        FROM user_calculations_over_time
        WHERE profile_id = ?
          AND user_id = ?
          AND days_since_epoch < #{today}
        ORDER BY 1
      ], profile_id, user_id).to_a
    end

    def score_over_time_for_account(profile_id, group_id)
      # FIXME: check for off-by-one error
      @connection.query(%[
        SELECT
          #{today} - days_since_epoch - 1 AS days_ago,
          AVG(IF(score > 0, score, NULL)) AS avg_score,
          SUM(IF(score > 0, score, NULL)) AS total_score
        FROM user_groups
        INNER JOIN user_calculations_over_time USING (user_id)
        WHERE profile_id = ?
          AND group_id = ?
          AND user_id NOT IN (#{blacklisted_users})
          AND days_since_epoch < #{today}
        GROUP BY 1
        ORDER BY 1
      ], profile_id, group_id).to_a
    end

    def score_over_time(profile_id, **_options)
      # FIXME: check for off-by-one error
      # FIXME: should the average score only consider active users? i.e. AVG(IF(score > 0, score, NULL))
      @connection.query(%[
        SELECT
          #{today} - days_since_epoch - 1 AS days_ago,
          AVG(score) AS avg_score,
          CAST(SUM(raw_score) AS UNSIGNED) AS total_score,
          CAST(SUM(IF(raw_score > 0, 1, 0)) AS UNSIGNED) AS active_users,
          COUNT(DISTINCT CASE WHEN raw_score > 0 THEN group_id ELSE NULL END) AS active_groups
        FROM user_calculations_over_time
        LEFT JOIN user_groups USING (user_id)
        WHERE profile_id = ?
          AND user_id NOT IN (#{blacklisted_users})
          AND (group_id IS NULL OR group_id NOT IN (#{blacklisted_groups}))
          AND days_since_epoch < #{today}
        GROUP BY days_ago
        ORDER BY days_ago
      ], profile_id).to_a
    end

    def over_time_for_event(event_id:, profile_id:)
      # FIXME: check for off-by-one error
      # FIXME: review whether counts for today should be included

      @connection.query(%[
        SELECT
          weeks_ago,
          CAST(COUNT(DISTINCT(user_id)) AS UNSIGNED) AS person_count,
          CAST(SUM(count) AS UNSIGNED) AS event_count
        FROM (
          SELECT
            user_id,
            FLOOR((#{today} - days_since_epoch - 1) / 7) AS weeks_ago,
            SUM(count) AS count
            FROM user_event_counts_by_day
            WHERE event_id = ?
              AND days_since_epoch < #{today}
            GROUP BY 1, 2
        ) event_counts
        INNER JOIN profile_users USING (user_id)
        WHERE profile_id = ?
          AND user_id NOT IN (#{blacklisted_users})
          AND user_id NOT IN (#{blacklisted_group_users})
        GROUP BY weeks_ago
        ORDER BY weeks_ago DESC
      ], event_id, profile_id).to_a
    end
  end
end
