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
      query('SELECT id FROM users LIMIT 1').any? || query('SELECT id FROM groups LIMIT 1').any?
    end
  end
end
