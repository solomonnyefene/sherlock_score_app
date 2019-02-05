module ReportingDB
  module UtilQueries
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

    def delete_score(profile_id)
      transaction do
        PROFILE_TABLES.each do |table|
          query("DELETE FROM #{table} WHERE profile_id = ?", profile_id)
        end
      end
    end

    def has_data?
      # note: there can't be traits/events/counts without there first being users/groups
      query(%(
        SELECT id FROM (
          (SELECT id FROM users LIMIT 1) UNION ALL
          (SELECT id FROM groups LIMIT 1)
        ) x
        LIMIT 1
      )).any?
    end

    def user_blacklist
      query('SELECT user_id FROM user_blacklist').to_a
    end

    def blacklist_user(user_id)
      query('INSERT IGNORE INTO user_blacklist(user_id) VALUES (?)', user_id)
    end

    def whitelist_user(user_id)
      query('DELETE FROM user_blacklist WHERE user_id = ?', user_id)
    end

    def user_blacklisted?(user_id)
      query('SELECT user_id FROM user_blacklist WHERE user_id = ?', user_id).any?
    end

    def group_blacklist
      query('SELECT group_id FROM group_blacklist').to_a
    end

    def blacklist_group(group_id)
      query('INSERT IGNORE INTO group_blacklist (group_id) VALUES (?)', group_id)
    end

    def whitelist_group(group_id)
      query('DELETE FROM group_blacklist WHERE group_id = ?', group_id)
    end

    def group_blacklisted?(group_id)
      query('SELECT group_id FROM group_blacklist WHERE group_id = ?', group_id).any?
    end
  end
end
