class DailySegmentDiffWorker
  include Sidekiq::Worker
  sidekiq_options queue: 'daily-segment-diff'

  def perform(product_id, score_id)
    @product_id = product_id
    @score_id = score_id

    # Segment and ship.
    DailySegmentResultWorker.perform_async({
      score_id: score.id,
      product_id: product.id,
      total_users: total_users,
      bucketed_users: bucketed_users
    })
  end

  private

  def total_users
    changed_users.length
  end

  def bucketed_users
    changed_users.group_by do |user|
      (user['new_score'] * 4).ceil
    end
  end

  def changed_users
    @changed_users ||= result.select do |user|
      user['old_score'] != user['new_score']
    end
  end

  def result
    query.as_json
  end

  def query
    connection.query(%[
      SELECT
        scores.user_id as id,
        utrv.last_value as email,
        scores.old as old_score,
        scores.new as new_score
      FROM (
        SELECT
          uec.user_id as user_id,
          LEAST(SUM(
            CASE
              WHEN uec.days_ago > 0
              THEN uec.score
              ELSE 0
            END
          ) / #{threshold}, 1) as old,
          LEAST(SUM(
            CASE
              WHEN uec.days_ago < #{lookback}
              THEN uec.score
              ELSE 0
            END
          ) / #{threshold}, 1) as new
        FROM #{db}.user_event_scores uec
        WHERE uec.days_ago <= #{lookback}
        GROUP BY uec.user_id
      ) scores
      JOIN #{db}.user_traits_resolved_values utrv
        ON utrv.user_id = scores.user_id
          AND utrv.trait_name = 'email'
    ].squish)
  end

  def threshold
    @threshold ||= connection.query(%[
      SELECT threshold
      FROM #{db}.score_thresholds
      WHERE score_thresholds.duration = ?;
    ].squish, lookback).as_json.first['threshold']
  end

  def connection
    @db ||= ReportingDB::Connection.new(product.reporting_database)
  end

  def db
    product.reporting_database
  end

  def product
    @product ||= Product.find(@product_id)
  end

  def score
    @score ||= Score.find(@score_id)
  end

  def lookback
    @lookback ||= score.lookback_in_days
  end
end
