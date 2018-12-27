module ReportingDB
  # Methods in the Writes module pertain to updating the reporting database,
  # and so the methods here are grouped by domain primarily for organizational
  # purposes rather than with an eye toward re-use or toward defining some
  # interface.  They also rely on the methods defined in ReportingDB::Connection:
  # #query/2, #execute/2, #escape/1, #transaction/1
  module Writes
    include Snippets

    PROFILE_TABLES = %w[event_weights profile_users segment_current_groups segment_previous_groups segment_previous_users].freeze

    # Maximum lookback in days. Ntote that this value cannot be increased without changes to the pipeline
    MAX_LOOKBACK = 90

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

      lambda = if threshold.nil? || threshold.zero?
                 0
               else
                 -1 / threshold.to_f
               end

      query("DELETE FROM user_event_counts_by_day WHERE days_since_epoch < #{today} - ?", MAX_LOOKBACK)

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
          #{profile_id},
          calculations.*,
          score - score_yesterday AS score_change
        FROM (
          SELECT
            user_id,
            SUM(IF(days_since_epoch >= #{today - lookback}, score, 0)) AS raw_score,
            1 - EXP(SUM(IF(days_since_epoch >= #{today - lookback}, score, 0)) * ?) AS score,
            1 - EXP(SUM(IF(days_since_epoch >= #{today - lookback - 1} AND
                           days_since_epoch < #{today - 1}, score, 0)) * ?) AS score_yesterday,
            1 - EXP(SUM(IF(days_since_epoch < #{today - lookback}, score, 0)) * ?) AS score_last_period
          FROM user_event_scores_by_day
          WHERE days_since_epoch >= #{today - lookback * 2}
            AND days_since_epoch < #{today}
            AND profile_id = ?
          GROUP BY 1
        ) calculations
      ], lambda, lambda, lambda, profile_id)

      lookback_days = MAX_LOOKBACK.times.map { |i| "SELECT #{i}" }.join(' UNION ALL ')
      query('DROP TABLE IF EXISTS lookback_days')
      query('CREATE TEMPORARY TABLE lookback_days (days_ago INT NOT NULL PRIMARY KEY)')
      query("INSERT INTO lookback_days #{lookback_days}")

      query('DELETE FROM user_calculations_over_time WHERE profile_id = ?', profile_id)
      query(%[
        INSERT INTO user_calculations_over_time (
          profile_id,
          user_id,
          days_since_epoch,
          raw_score,
          score
        )
        SELECT
          #{profile_id},
          calculations.*
        FROM (
          SELECT
            user_id,
            #{today} - days_ago AS days_since_epoch,
            SUM(score) AS raw_score,
            1 - EXP(SUM(score) * ?) AS score
          FROM lookback_days
          INNER JOIN (
            SELECT
              user_id,
              days_since_epoch,
              SUM(score) AS score
            FROM user_event_scores_by_day
            WHERE profile_id = ?
              AND days_since_epoch < #{today}
            GROUP BY 1, 2
          ) scores ON #{today} - days_since_epoch >= days_ago AND #{today} - days_since_epoch - days_ago < ?
          WHERE days_ago <= ?
          GROUP BY 1, 2
        ) calculations
      ], lambda, profile_id, lookback, MAX_LOOKBACK - lookback)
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
