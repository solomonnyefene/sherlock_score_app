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
  end
end
