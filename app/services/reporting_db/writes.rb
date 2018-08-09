module ReportingDB
  # Methods in the Writes module pertain to updating the reporting database,
  # and so the methods here are grouped by domain primarily for organizational
  # purposes rather than with an eye toward re-use or toward defining some
  # interface.  They also rely on the methods defined in ReportingDB::Connection:
  # #query/2, #execute/2, #escape/1, #transaction/1
  module Writes
    PROFILE_TABLES = %w[event_weights profile_users score_parameters segment_current_groups segment_previous_groups segment_previous_users].freeze

    # NOTE: This method will *WRITE* to the reporting database!
    # Updates all tables and views after a change to the weighted events
    #
    # ```
    # > connection = ReportingDB::Connection.new('score_data')
    # > connection.refresh!(
    #     event_weights: Score.last.event_weights,
    #     quantile: 0.90
    #   )
    # => true
    # ```
    def refresh!(profile_id, event_weights: [], quantile: 0.90)
      return false unless event_weights.present?

      placeholders = ('(?, ?, ?), ' * event_weights.length).chomp(', ')
      values = event_weights.flat_map do |event_weight|
        [event_weight[:id], event_weight[:weight], profile_id]
      end

      transaction do
        query('DELETE FROM event_weights WHERE profile_id = ?;', profile_id)
        query("INSERT INTO event_weights(event_id, weight, profile_id) VALUES #{placeholders};", *values)
        query('CALL refresh_score_model(?, ?);', profile_id, quantile)
      end
    end

    def refresh_without_rewrite!(profile_id, quantile: 0.90)
      query('CALL refresh_score_model(?, ?);', profile_id, quantile)
    end

    def delete_score(score_id)
      transaction do
        PROFILE_TABLES.each do |table|
          query(%[
            DELETE FROM #{table} WHERE profile_id = ?
          ].squish, score_id)
        end
      end
    end
  end
end
