# A dumping ground for queries that either haven't been ported from the
# legacy layer, or that don't belong anywhere else
module Query
  class Misc
    include Snippets

    attr_reader :timezone

    PROFILE_TABLES = %w[
      event_weights
      profile_users
      segment_current_users
      segment_current_groups
      user_calculations
      user_calculations_over_time
    ].freeze

    def initialize(connection, timezone:, **_)
      @connection = connection
      @timezone = timezone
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
      @connection.query(%[
        SELECT
          #{today} - days_since_epoch AS days_ago,
          score
        FROM user_calculations_over_time
        WHERE profile_id = ?
          AND user_id = ?
        ORDER BY 1
      ], profile_id, user_id).to_a
    end

    def score_over_time_for_account(profile_id, group_id)
      @connection.query(%[
        SELECT
          #{today} - days_since_epoch AS days_ago,
          users.active_users,
          groups.score
        FROM (
          SELECT
            days_since_epoch,
            CAST(SUM(active) AS UNSIGNED) AS active_users
          FROM user_calculations_over_time
          INNER JOIN user_groups USING (user_id)
          WHERE profile_id = ?
            AND group_id = ?
            AND user_id NOT IN (#{blacklisted_users})
          GROUP BY 1
        ) users LEFT JOIN (
          SELECT
            days_since_epoch,
            score
          FROM group_calculations_over_time
          WHERE profile_id = ?
            AND group_id = ?
        ) groups USING (days_since_epoch)
        ORDER BY 1
      ], profile_id, group_id, profile_id, group_id).to_a
    end

    def score_over_time(profile_id)
      # FIXME: a group should not be considered active if all of its (active) users are blacklisted

      @connection.query(%[
        SELECT
          #{today} - days_since_epoch AS days_ago,
          users.avg_score,
          users.total_score,
          users.active_users,
          groups.active_groups
        FROM (
          SELECT
            days_since_epoch,
            AVG(score) AS avg_score,
            CAST(SUM(raw_score) AS UNSIGNED) AS total_score,
            CAST(SUM(active) AS UNSIGNED) AS active_users
          FROM user_calculations_over_time
          WHERE profile_id = ?
            AND user_id NOT IN (#{blacklisted_users})
            AND user_id NOT IN (#{blacklisted_group_users})
          GROUP BY 1
        ) users LEFT JOIN (
          SELECT
            days_since_epoch,
            CAST(SUM(active) AS UNSIGNED) AS active_groups
          FROM group_calculations_over_time
          WHERE profile_id = ?
            AND group_id NOT IN (#{blacklisted_groups})
          GROUP BY 1
        ) groups USING (days_since_epoch)
        ORDER BY 1
      ], profile_id, profile_id).to_a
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

    def event_over_time_by_user(_profile_id, event_id, user_id)
      @connection.query(%[
        SELECT
          #{today} - days_since_epoch AS days_ago,
          CAST(SUM(count) AS UNSIGNED) AS count
        FROM user_event_counts_by_day
        WHERE event_id = ?
          AND user_id = ?
          AND days_since_epoch <= #{today}
        GROUP BY 1
        ORDER BY 1
      ], event_id, user_id).to_a
    end

    def event_over_time_by_group(profile_id, event_id, group_id)
      @connection.query(%[
        SELECT
          #{today} - days_since_epoch AS days_ago,
          CAST(SUM(count) AS UNSIGNED) AS count
        FROM user_event_counts_by_day
        INNER JOIN user_groups USING (user_id)
        INNER JOIN profile_users USING (user_id)
        WHERE profile_id = ?
          AND event_id = ?
          AND group_id = ?
          AND user_id NOT IN (#{blacklisted_users})
          AND days_since_epoch <= #{today}
        GROUP BY 1
        ORDER BY 1
      ], profile_id, event_id, group_id).to_a
    end

    def segment_account_info(profile_id)
      # FIXME: omit groups where all of the users are blacklisted?
      @connection.query(%[
        SELECT
          segment_id AS id,
          COUNT(*) AS count
        FROM segment_current_groups
        WHERE group_id NOT IN (#{blacklisted_groups})
          AND profile_id = ?
        GROUP BY segment_id
      ], profile_id).to_a.map { |segment| [segment['id'], segment] }.to_h
    end

    def segment_user_info(profile_id)
      @connection.query(%[
        SELECT
          segment_id AS id,
          COUNT(*) AS count
        FROM segment_current_users
        WHERE user_id NOT IN (#{blacklisted_users})
          AND user_id NOT IN (#{blacklisted_group_users})
          AND profile_id = ?
        GROUP BY segment_id
      ], profile_id).to_a.map { |segment| [segment['id'], segment] }.to_h
    end
  end
end
