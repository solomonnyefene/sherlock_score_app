# The score refresher is responsible for calculating and caching user scores
# given event counts and weights.
#
# The scoring algorithm works by looking at event counts over some lookback period. Counts
# in the period are multipled by the customer's chosen event weights and summed to get a raw
# score for each user.
#
# The raw score then undergoes:
# - censoring, to reduce the impact of outliers
# - normalization, so that scores take on a value between 0 and 1
#
# Scores are multipled by 100 before being displayed to the customer. For example, a cached
# score of 0.75 is displayed as 75.
#
# User scores are cached in `user_calculations` and over time calculations are cached
# in `user_calculations_over_time`.
#
module Refreshers
  class Score
    # FIXME: move required snippets
    include ReportingDB::Snippets

    QUANTILE = 0.9

    # Maximum lookback in days. Note that this value cannot be increased without changes to the pipeline
    MAX_LOOKBACK = 90

    def self.refresh(score)
      return unless score

      Query::Connection.open(score.product.reporting_database) do |connection|
        connection.transaction { new(score, connection).refresh }
      end
    end

    def initialize(score, connection)
      @score = score
      @timezone = score.product.timezone
      @connection = connection
    end

    def refresh
      @score.transaction do
        cache_event_weights

        roll_off_historical_counts

        delete_stale_scores
        calculate_scores

        delete_stale_scores_over_time
        calculate_scores_over_time
      end
    end

    private

    def cache_event_weights
      @connection.query('DELETE FROM event_weights WHERE profile_id = ?', @score.id)

      return unless @score.event_weights.present?

      placeholders = Array.new(@score.event_weights.length) { '(?,?,?)' }.join(', ')

      values = @score.event_weights.flat_map do |pair|
        name = pair[:filter][:event]
        row = @connection.query('SELECT id FROM events WHERE name = ?', name).first
        raise "No reporting DB event named '#{name}'" unless row

        [row['id'], pair[:weight], @score.id]
      end

      @connection.query("INSERT INTO event_weights(event_id, weight, profile_id) VALUES #{placeholders}", *values)
    end

    def roll_off_historical_counts
      # FIXME: also roll off counts for user_event_counts_by_{week,month,year}
      @connection.query('DELETE FROM user_event_counts_by_day WHERE days_since_epoch < ?', today - MAX_LOOKBACK)
    end

    def delete_stale_scores
      @connection.query('DELETE FROM user_calculations WHERE profile_id = ?', @score.id)
    end

    def delete_stale_scores_over_time
      @connection.query('DELETE FROM user_calculations_over_time WHERE profile_id = ?', @score.id)
    end

    def calculate_scores
      @connection.query(%[
        INSERT INTO user_calculations (
          profile_id,
          user_id,
          last_seen,
          raw_score,
          score,
          score_yesterday,
          score_last_period,
          score_change
        )
        SELECT
          ?,
          calculations.*,
          score - score_yesterday AS score_change
        FROM (
          SELECT
            user_id,
            MAX(days_since_epoch) last_seen,
            SUM(IF(days_since_epoch >= ? AND days_since_epoch < ?, count * weight, 0)) AS raw_score,
            1 - EXP(SUM(IF(days_since_epoch >= ? AND days_since_epoch < ?, count * weight, 0)) * ?) AS score,
            1 - EXP(SUM(IF(days_since_epoch >= ? AND days_since_epoch < ?, count * weight, 0)) * ?) AS score_yesterday,
            1 - EXP(SUM(IF(days_since_epoch < ?, count * weight, 0)) * ?) AS score_last_period
          FROM user_event_counts_by_day
          INNER JOIN profile_users USING (user_id)
          INNER JOIN event_weights USING (profile_id, event_id)
          WHERE days_since_epoch >= ?
            AND days_since_epoch <= ?
            AND profile_id = ?
          GROUP BY 1
        ) calculations
      ], @score.id, lookback_start, today, lookback_start, today, lambda, lookback_start - 1, today - 1,
        lambda, lookback_start, lambda, today - @score.lookback * 2, today, @score.id)
    end

    def calculate_scores_over_time
      @connection.query(%[
        INSERT INTO user_calculations_over_time (
          profile_id,
          user_id,
          days_since_epoch,
          raw_score,
          score
        )
        SELECT
          ?,
          calculations.*
        FROM (
          SELECT
            user_id,
            ? - days_ago AS days_since_epoch,
            SUM(score) AS raw_score,
            1 - EXP(SUM(score) * ?) AS score
          FROM (#{lookback_days}) lookback_days
          INNER JOIN (
            SELECT
              user_id,
              days_since_epoch,
              SUM(count * weight) AS score
            FROM user_event_counts_by_day
            INNER JOIN profile_users USING (user_id)
            INNER JOIN event_weights USING (profile_id, event_id)
            WHERE profile_id = ?
              AND days_since_epoch < ?
            GROUP BY 1, 2
          ) scores ON ? - days_since_epoch >= days_ago AND ? - days_since_epoch - days_ago < ?
          WHERE days_ago <= ?
          GROUP BY 1, 2
        ) calculations
      ], @score.id, today, lambda, @score.id, today, today, today,
        @score.lookback, MAX_LOOKBACK - @score.lookback)
    end

    def lookback_start
      today - @score.lookback
    end

    def lookback_days
      Array.new(MAX_LOOKBACK) { |i| "SELECT #{i} days_ago" }.join(' UNION ALL ')
    end

    def lambda
      @lambda ||= begin
        if threshold.nil? || threshold.zero?
          0
        else
          -1 / threshold.to_f
        end
      end
    end

    def threshold
      @threshold ||= @connection.query(%[
        SELECT SUM(count * weight) threshold
        FROM user_event_counts_by_day
        INNER JOIN profile_users USING (user_id)
        INNER JOIN event_weights USING (profile_id, event_id)
        WHERE days_since_epoch >= #{today} - ?
          AND days_since_epoch < #{today}
          AND user_id NOT IN (#{BLACKLISTED_USERS})
          AND user_id NOT IN (#{BLACKLISTED_GROUP_USERS})
          AND profile_id = ?
        GROUP BY user_id
        ORDER BY 1
        LIMIT 1
        OFFSET ?
      ], @score.lookback, @score.id, quantile_count).first.try(:[], 'threshold')
    end

    def quantile_count
      @quantile_count ||= @connection.query(%[
        SELECT FLOOR(? * COUNT(DISTINCT user_id)) quantile_count
        FROM user_event_counts_by_day
        INNER JOIN profile_users USING (user_id)
        INNER JOIN event_weights USING (profile_id, event_id)
        WHERE days_since_epoch >= #{today} - ?
          AND days_since_epoch < #{today}
          AND user_id NOT IN (#{BLACKLISTED_USERS})
          AND user_id NOT IN (#{BLACKLISTED_GROUP_USERS})
          AND profile_id = ?
      ], QUANTILE, @score.lookback, @score.id).first['quantile_count'].to_i
    end
  end
end
