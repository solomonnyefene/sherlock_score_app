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

      ReportingDB::Connection.for_product(score.product) do |db|
        db.transaction { new(score, db).refresh }
      end
    end

    def initialize(score, db)
      @score = score
      @db = db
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
      @db.query('DELETE FROM event_weights WHERE profile_id = ?', @score.id)

      event_weights = @score.event_ids_and_weights(@db)

      return unless event_weights.present?

      placeholders = Array.new(event_weights.length) { '(?,?,?)' }.join(', ')
      values = event_weights.flat_map { |e| [e[:id], e[:weight], @score.id] }

      @db.query("INSERT INTO event_weights(event_id, weight, profile_id) VALUES #{placeholders}", *values)
    end

    def roll_off_historical_counts
      # FIXME: also roll off counts for user_event_counts_by_{week,month,year}
      @db.query('DELETE FROM user_event_counts_by_day WHERE days_since_epoch < ?', @db.today - MAX_LOOKBACK)
    end

    def delete_stale_scores
      @db.query('DELETE FROM user_calculations WHERE profile_id = ?', @score.id)
    end

    def delete_stale_scores_over_time
      @db.query('DELETE FROM user_calculations_over_time WHERE profile_id = ?', @score.id)
    end

    def calculate_scores
      @db.query(%[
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
          ?,
          calculations.*,
          score - score_yesterday AS score_change
        FROM (
          SELECT
            user_id,
            SUM(IF(days_since_epoch >= ?, score, 0)) AS raw_score,
            1 - EXP(SUM(IF(days_since_epoch >= ?, score, 0)) * ?) AS score,
            1 - EXP(SUM(IF(days_since_epoch >= ? AND days_since_epoch < ?, score, 0)) * ?) AS score_yesterday,
            1 - EXP(SUM(IF(days_since_epoch < ?, score, 0)) * ?) AS score_last_period
          FROM user_event_scores_by_day
          WHERE days_since_epoch >= ?
            AND days_since_epoch < ?
            AND profile_id = ?
          GROUP BY 1
        ) calculations
      ], @score.id, lookback_start, lookback_start, lambda, lookback_start - 1, @db.today - 1,
        lambda, lookback_start, lambda, @db.today - @score.lookback * 2, @db.today, @score.id)
    end

    def calculate_scores_over_time
      @db.query(%[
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
              SUM(score) AS score
            FROM user_event_scores_by_day
            WHERE profile_id = ?
              AND days_since_epoch < ?
            GROUP BY 1, 2
          ) scores ON ? - days_since_epoch >= days_ago AND ? - days_since_epoch - days_ago < ?
          WHERE days_ago <= ?
          GROUP BY 1, 2
        ) calculations
      ], @score.id, @db.today, lambda, @score.id, @db.today, @db.today, @db.today,
        @score.lookback, MAX_LOOKBACK - @score.lookback)
    end

    def lookback_start
      @db.today - @score.lookback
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
      @db.query(%[
        SELECT SUM(score) threshold
        FROM user_event_scores_by_day
        WHERE days_since_epoch >= #{@db.today} - ?
          AND days_since_epoch < #{@db.today}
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
      @db.query(%[
        SELECT FLOOR(? * COUNT(DISTINCT user_id)) quantile_count
        FROM user_event_scores_by_day
        WHERE days_since_epoch >= #{@db.today} - ?
          AND days_since_epoch < #{@db.today}
          AND user_id NOT IN (#{BLACKLISTED_USERS})
          AND user_id NOT IN (#{BLACKLISTED_GROUP_USERS})
          AND profile_id = ?
      ], QUANTILE, @score.lookback, @score.id).first['quantile_count'].to_i
    end
  end
end
