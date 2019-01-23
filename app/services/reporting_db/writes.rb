module ReportingDB
  module Writes
    PROFILE_TABLES = %w[
      event_weights
      profile_users
      segment_current_users
      segment_previous_users
      segment_current_groups
      segment_previous_groups
      user_segment_history
      group_segment_history
    ].freeze

    def delete_score(score_id)
      transaction do
        PROFILE_TABLES.each do |table|
          query(%[
            DELETE FROM #{table} WHERE profile_id = ?
          ], score_id)
        end
      end
    end
  end
end
