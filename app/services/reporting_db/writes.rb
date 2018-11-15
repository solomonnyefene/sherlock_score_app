module ReportingDB
  # Methods in the Writes module pertain to updating the reporting database,
  # and so the methods here are grouped by domain primarily for organizational
  # purposes rather than with an eye toward re-use or toward defining some
  # interface.  They also rely on the methods defined in ReportingDB::Connection:
  # #query/2, #execute/2, #escape/1, #transaction/1
  module Writes
    include Snippets

    PROFILE_TABLES = %w[event_weights profile_users score_parameters segment_current_groups segment_previous_groups segment_previous_users].freeze

    LOOKBACKS = [1, 7, 30].freeze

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

      query('DELETE FROM event_weights WHERE profile_id = ?', profile_id)
      query("INSERT INTO event_weights(event_id, weight, profile_id) VALUES #{placeholders}", *values)
      query('DELETE FROM score_parameters WHERE profile_id = ?', profile_id)

      LOOKBACKS.each do |lookback|
        quantile_count = query(%[
          SELECT FLOOR(? * COUNT(DISTINCT user_id)) quantile_count
          FROM user_event_scores_by_day
          WHERE days_since_epoch >= #{today} - ?
            AND days_since_epoch < #{today}
            AND user_id NOT IN (#{BLACKLISTED_USERS})
            AND user_id NOT IN (#{BLACKLISTED_GROUP_USERS})
            AND profile_id = ?
        ].squish, quantile, lookback, profile_id).first['quantile_count'].to_i

        threshold = query(%[
          SELECT SUM(score) threshold
          FROM user_event_scores_by_day
          WHERE days_since_epoch >= #{today} - ?
            AND days_since_epoch < #{today}
            AND user_id NOT IN (#{BLACKLISTED_USERS})
            AND user_id NOT IN (#{BLACKLISTED_GROUP_USERS})
            AND profile_id = ?
          GROUP BY user_id
          ORDER BY 1
          LIMIT 1
          OFFSET ?
        ].squish, lookback, profile_id, quantile_count).first.try(:[], 'threshold')

        query(%[
          INSERT INTO score_parameters(profile_id, duration, lambda)
          VALUES (?, ?, IFNULL(1 / ?, 0))
        ].squish, profile_id, lookback, threshold)
      end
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
