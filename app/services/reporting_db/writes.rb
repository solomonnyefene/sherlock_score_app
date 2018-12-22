module ReportingDB
  # Methods in the Writes module pertain to updating the reporting database,
  # and so the methods here are grouped by domain primarily for organizational
  # purposes rather than with an eye toward re-use or toward defining some
  # interface.  They also rely on the methods defined in ReportingDB::Connection:
  # #query/2, #execute/2, #escape/1, #transaction/1
  module Writes
    include Snippets

    PROFILE_TABLES = %w[event_weights profile_users score_parameters segment_current_groups segment_previous_groups segment_previous_users].freeze

    def refresh!(profile_id, event_weights:, lookback:, quantile: 0.90)
      return false unless event_weights.present?

      placeholders = ('(?, ?, ?), ' * event_weights.length).chomp(', ')
      values = event_weights.flat_map do |event_weight|
        [event_weight[:id], event_weight[:weight], profile_id]
      end

      query('DELETE FROM event_weights WHERE profile_id = ?', profile_id)
      query("INSERT INTO event_weights(event_id, weight, profile_id) VALUES #{placeholders}", *values)

      quantile_count = query(%[
        SELECT FLOOR(? * COUNT(DISTINCT user_id)) quantile_count
        FROM user_event_scores_by_day
        WHERE days_since_epoch >= #{today} - ?
          AND days_since_epoch < #{today}
          AND user_id NOT IN (#{BLACKLISTED_USERS})
          AND user_id NOT IN (#{BLACKLISTED_GROUP_USERS})
          AND profile_id = ?
      ], quantile, lookback, profile_id).first['quantile_count'].to_i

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
      ], lookback, profile_id, quantile_count).first.try(:[], 'threshold')

      query('DELETE FROM score_parameters WHERE profile_id = ?', profile_id)
      query(%[
        INSERT INTO score_parameters(profile_id, duration, lambda)
        VALUES (?, ?, IFNULL(1 / ?, 0))
      ], profile_id, lookback, threshold)

      query('DELETE FROM user_calculations WHERE profile_id = ?', profile_id)
      query(%[
        INSERT INTO user_calculations (
          profile_id,
          user_id,
          raw_score,
          score,
          score_yesterday,
          score_last_period,
          score_change
        )
        SELECT
          calculations.*,
          score - score_yesterday AS score_change
        FROM (
          SELECT
            profile_id,
            user_id,
            SUM(IF(days_since_epoch >= #{today} - ?, score, 0)) AS raw_score,
            1 - EXP(SUM(IF(days_since_epoch >= #{today} - ?, score, 0))
                    * (SELECT -lambda FROM score_parameters
                       WHERE duration = ?
                       AND profile_id = ?))
              AS score,
            1 - EXP(SUM(IF(days_since_epoch >= #{today - 1} - ? AND
                           days_since_epoch < #{today - 1}, score, 0))
                    * (SELECT -lambda FROM score_parameters
                       WHERE duration = ?
                       AND profile_id = ?))
              AS score_yesterday,
            1 - EXP(SUM(IF(days_since_epoch < #{today} - ?, score, 0))
                    * (SELECT -lambda FROM score_parameters
                       WHERE duration = ?
                       AND profile_id = ?))
              AS score_last_period
          FROM user_event_scores_by_day
          WHERE days_since_epoch >= #{today} - ? * 2
            AND days_since_epoch < #{today}
            AND profile_id = ?
          GROUP BY 1, 2
        ) calculations
      ], lookback, lookback, lookback, profile_id, lookback, lookback, profile_id, lookback, lookback,
        profile_id, lookback, profile_id)
    end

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
