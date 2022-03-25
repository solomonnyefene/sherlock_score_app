# The scoring algorithm works by looking at event counts over some lookback period. Counts
# in the period are multiplied by the customer's chosen event weights and summed to get a raw
# score for each user or group.
#
# The raw score then undergoes:
# - censoring, to reduce the impact of outliers
# - normalization, so that scores take on a value between 0 and 1
#
# Scores are multiplied by 100 before being displayed to the customer. For example, a cached
# score of 0.75 is displayed as 75.
#
# This refresher base, inherited by the UserScore and GroupScore refreshers, also calculates
# other expensive calculations and caches them in the {user,group}_calculations{,_over_time}
# tables for use by the query layer.
#
module Refreshers
  class Score
    include Query::Snippets

    attr_reader :timezone

    QUANTILE = 0.9

    # Maximum lookback in days. Note that this value cannot be increased without changes to the pipeline
    MAX_LOOKBACK = 90

    TREND_LOOKBACKS = [7, 30].freeze

    def initialize(score, connection)
      @score = score
      @timezone = score.product.timezone
      @connection = connection
      @current_threshold = threshold
    end

    def scope
      raise NotImplementedError
    end

    def refresh
      
      delete_stale_scores
      @curr_lambda = lambda
      calculate_scores

      delete_stale_scores_over_time
      calculate_scores_over_time
      add_events_not_triggered if slow_queries?

      TREND_LOOKBACKS.each(&method(:calculate_trend))
    end

    def delete_stale_scores
      Logging::ApiLogger.log(channel: 'Refreshers::Score', direction: 'up', payload: "Refreshers::Score Deleting Stale Scores starting score_ids=#{@score.id}", response_code: "Starting #{Time.now}", account_id: nil, score_id: @score.id,  response:"")
      @connection.query("DELETE FROM #{scope}_calculations WHERE profile_id = ?", @score.id)
      Logging::ApiLogger.log(channel: 'Refreshers::Score', direction: 'up', payload: "Refreshers::Score Deleting Stale Scores ending score_ids=#{@score.id}", response_code: "Starting #{Time.now}", account_id: nil, score_id: @score.id,  response:"")
    end

    def delete_stale_scores_over_time
      Logging::ApiLogger.log(channel: 'Refreshers::Score', direction: 'up', payload: "Refreshers::Score Deleting Stale Scores over time starting score_ids=#{@score.id}", response_code: "Starting #{Time.now}", account_id: nil, score_id: @score.id,  response:"")
      @connection.query("DELETE FROM #{scope}_calculations_over_time WHERE profile_id = ?", @score.id)
      Logging::ApiLogger.log(channel: 'Refreshers::Score', direction: 'up', payload: "Refreshers::Score Deleting Stale Scores over time ending score_ids=#{@score.id}", response_code: "Starting #{Time.now}", account_id: nil, score_id: @score.id,  response:"")
    end

    def calculate_scores
      Logging::ApiLogger.log(channel: 'Refreshers::Score', direction: 'up', payload: "Refreshers::Score Calculating Scores starting score_ids=#{@score.id}", response_code: "Starting #{Time.now}", account_id: nil, score_id: @score.id,  response:"")
      lookback_start = today - @score.lookback

      @connection.query(%[
        INSERT INTO #{scope}_calculations (
          profile_id,
          #{scope}_id,
          raw_score,
          score,
          score_yesterday,
          score_last_period,
          score_change,
          last_seen
        )
        SELECT
          ?,
          IFNULL(calculations.#{scope}_id, activity.#{scope}_id) #{scope}_id,
          calculations.raw_score,
          calculations.score,
          calculations.score_yesterday,
          calculations.score_last_period,
          score - score_last_period AS score_change,
          last_seen
        FROM (
          SELECT
            #{scope}_id,
            SUM(IF(days_since_epoch >= ? AND days_since_epoch < ?, count * weight, 0)) AS raw_score,
            1 - EXP(SUM(IF(days_since_epoch >= ? AND days_since_epoch < ?, count * weight, 0)) * ?) AS score,
            1 - EXP(SUM(IF(days_since_epoch >= ? AND days_since_epoch < ?, count * weight, 0)) * ?) AS score_yesterday,
            1 - EXP(SUM(IF(days_since_epoch < ?, count * weight, 0)) * ?) AS score_last_period
          FROM user_event_counts_by_day
          INNER JOIN profile_users USING (user_id)
          INNER JOIN event_weights USING (event_id, profile_id)
          LEFT JOIN user_groups USING (user_id)
          WHERE days_since_epoch >= ?
            AND days_since_epoch <= ?
            AND profile_id = ?
            AND #{scope}_id IS NOT NULL
          GROUP BY 1
        ) calculations
        RIGHT JOIN (
          SELECT
            #{scope}_id,
            MAX(days_since_epoch) last_seen
          FROM user_event_counts_by_day
            INNER JOIN profile_users USING (user_id)
            INNER JOIN event_weights USING (event_id, profile_id)
            LEFT JOIN user_groups USING (user_id)
          WHERE
            profile_id = ?
            AND #{scope}_id IS NOT NULL
          GROUP BY 1
        ) activity USING (#{scope}_id)
      ], @score.id, lookback_start, today, lookback_start, today, @curr_lambda, lookback_start - 1, today - 1,
      @curr_lambda, lookback_start, @curr_lambda, today - @score.lookback * 2, today, @score.id, @score.id)
        Logging::ApiLogger.log(channel: 'Refreshers::Score', direction: 'up', payload: "Refreshers::Score Calculating Scores  ending score_ids=#{@score.id}", response_code: "Starting #{Time.now}", account_id: nil, score_id: @score.id,  response:"")
    end

    def calculate_scores_over_time
      Logging::ApiLogger.log(channel: 'Refreshers::Score', direction: 'up', payload: "Refreshers::Score Calculating Scores over time  starting score_ids=#{@score.id}", response_code: "Starting #{Time.now}", account_id: nil, score_id: @score.id,  response:"")
      @connection.query(%[
        INSERT INTO #{scope}_calculations_over_time (
          profile_id,
          #{scope}_id,
          days_since_epoch,
          raw_score,
          score,
          active
        )
        SELECT
          ?,
          calculations.*
        FROM (
          SELECT
            #{scope}_id,
            ? - days_ago AS days_since_epoch,
            SUM(IF(? - days_since_epoch - days_ago BETWEEN 1 AND ?, score, 0)) AS raw_score,
            1 - EXP(SUM(IF(? - days_since_epoch - days_ago BETWEEN 1 AND ?, score, 0)) * ?) AS score,
            SUM(
              IF(
                (days_ago = 0 AND days_since_epoch = ?) OR (? - days_since_epoch - days_ago BETWEEN 1 AND ?),
                score,
                0
              )
            ) > 0 AS active
          FROM (#{lookback_days}) lookback_days
          INNER JOIN (
            SELECT
              #{scope}_id,
              days_since_epoch,
              SUM(count * weight) AS score
            FROM user_event_counts_by_day
            INNER JOIN profile_users USING (user_id)
            INNER JOIN event_weights USING (event_id, profile_id)
            LEFT JOIN user_groups USING (user_id)
            WHERE profile_id = ?
              AND #{scope}_id IS NOT NULL
            GROUP BY 1, 2
          ) scores ON ? - days_since_epoch - days_ago BETWEEN 0 AND ?
          WHERE days_ago <= ?
          GROUP BY 1, 2
        ) calculations
      ], @score.id, today, today, @score.lookback, today, @score.lookback, @curr_lambda, today, today,
        @score.lookback, @score.id, today, @score.lookback, MAX_LOOKBACK - @score.lookback)
        Logging::ApiLogger.log(channel: 'Refreshers::Score', direction: 'up', payload: "Refreshers::Score Calculating Scores over time  ending score_ids=#{@score.id}", response_code: "Starting #{Time.now}", account_id: nil, score_id: @score.id,  response:"")
    end

    def calculate_trend(lookback)
      Logging::ApiLogger.log(channel: 'Refreshers::Score', direction: 'up', payload: "Refreshers::Score Calculating Trend   starting score_ids=#{@score.id}", response_code: "Starting #{Time.now}", account_id: nil, score_id: @score.id,  response:"")
      lookback_start = today - lookback

      sx = Array.new(lookback) { |i| lookback_start + i }.sum
      sxx = Array.new(lookback) { |i| (lookback_start + i)**2 }.sum

      @connection.query(%(
        INSERT INTO #{scope}_calculations (
          profile_id,
          #{scope}_id,
          score_trend_slope_#{lookback}d,
          score_trend_intercept_#{lookback}d
        )
          SELECT
            ? profile_id,
            #{scope}_id,
            (?*sxy - ?*sy) / (?*? - ?*?) AS score_trend_slope_#{lookback}d,
            (sy*? - ?*sxy) / (?*? - ?*?) AS score_trend_intercept_#{lookback}d
          FROM (
            SELECT
              #{scope}_id,
              SUM(score) AS sy,
              SUM(days_since_epoch * score) AS sxy,
              SUM(score * score) AS syy
            FROM #{scope}_calculations_over_time
            WHERE profile_id = ?
              AND days_since_epoch >= ?
              AND days_since_epoch < ?
            GROUP BY 1
          ) aggs
        ON DUPLICATE KEY UPDATE
          score_trend_slope_#{lookback}d = VALUES(score_trend_slope_#{lookback}d),
          score_trend_intercept_#{lookback}d = VALUES(score_trend_intercept_#{lookback}d)
      ), @score.id, lookback, sx, lookback, sxx, sx, sx, sxx, sx, lookback,
        sxx, sx, sx, @score.id, lookback_start, today)
    end

    def lookback_days
      Array.new(MAX_LOOKBACK) { |i| "SELECT #{i} days_ago" }.join(' UNION ALL ')
    end

    def lambda
      @lambda ||= begin
        if @current_threshold.nil? || @current_threshold.zero?
          0
        else
          -1 / @current_threshold.to_f
        end
      end
    end

    def threshold
      @threshold ||= @connection.query(%[
        SELECT SUM(count * weight) threshold
        FROM user_event_counts_by_day
        INNER JOIN profile_users USING (user_id)
        INNER JOIN event_weights USING (event_id, profile_id)
        LEFT JOIN user_groups USING (user_id)
        WHERE days_since_epoch >= #{today} - ?
          AND days_since_epoch < #{today}
          AND user_id NOT IN (#{blacklisted_users})
          AND (group_id IS NULL OR group_id NOT IN (#{blacklisted_groups}))
          AND #{scope}_id IS NOT NULL
          AND profile_id = ?
        GROUP BY #{scope}_id
        ORDER BY 1
        LIMIT 1
        OFFSET ?
      ], @score.lookback, @score.id, quantile_count).first.try(:[], 'threshold')
    end

    def quantile_count
      @quantile_count ||= @connection.query(%[
        SELECT FLOOR(? * COUNT(DISTINCT #{scope}_id)) quantile_count
        FROM user_event_counts_by_day
        INNER JOIN profile_users USING (user_id)
        INNER JOIN event_weights USING (event_id, profile_id)
        LEFT JOIN user_groups USING (user_id)
        WHERE days_since_epoch >= #{today} - ?
          AND days_since_epoch < #{today}
          AND user_id NOT IN (#{blacklisted_users})
          AND (group_id IS NULL OR group_id NOT IN (#{blacklisted_groups}))
          AND #{scope}_id IS NOT NULL
          AND profile_id = ?
      ], QUANTILE, @score.lookback, @score.id).first['quantile_count'].to_i
    end

    def add_events_not_triggered
      query = Query::MostEngagingEvents.new(
        lookback: @score.lookback,
        not_used: true,
        profile_id: @score.id,
        scope: scope
      )
      @connection.query(%[
        INSERT INTO #{scope}_calculations (
          profile_id,
          #{scope}_id,
          events_not_triggered
        )
        SELECT
          ?,
          #{scope}_id,
          most_engaging_events_not_used AS events_not_triggered
        FROM (#{query.sql}) grouped_events
        ON DUPLICATE KEY UPDATE
          events_not_triggered = VALUES(events_not_triggered)
      ], @score.id, *query.args)
    end

    def slow_queries?
      Gatekeeper.enabled?(:slow_queries, @score.account)
    end
  end
end
