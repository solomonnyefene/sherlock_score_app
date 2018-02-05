# Queries for all active users who have new scores today
# and segments them.

class DailySegmentDiffWorker
  include Sidekiq::Worker
  sidekiq_options queue: 'sherlock'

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

    db.close
  end

  private

  def total_users
    query.length
  end

  def bucketed_users
    query.group_by do |user|
      (user['new_score'] * 4).ceil
    end
  end

  def query
    @query ||= connection.active_users_with_history(
      lookback: lookback,
      limit: 18_446_744_073_709_551_615,
      offset: 0
    )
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
