# Queries for all active users who have new scores today
# and segments them.

class DefaultSegmentDiffWorker
  include Sidekiq::Worker
  sidekiq_options queue: 'sherlock'

  def perform(product_id, score_id)
    @product_id = product_id
    @score_id = score_id

    # Segment and ship.
    SegmentDiffResultWorker.perform_async({
      score_id: score.id,
      product_id: product.id,
      total_users: total_users,
      bucketed_users: bucketed_users
    })

    connection.close
  end

  private

  def total_users
    query.length
  end

  def bucketed_users
    query.group_by do |user|
      user['segment']
    end
  end

  def query
    @query ||= connection.active_users_trends(
      lookback: lookback,
      limit: 18_446_744_073_709_551_615,
      offset: 0
    )
  end

  def connection
    @connection ||= ReportingDB::Connection.new(product.reporting_database)
  end

  def db
    @db ||= product.reporting_database
  end

  def product
    @product ||= Product.find_by(id: @product_id)
  end

  def score
    @score ||= Score.find(@score_id)
  end

  def lookback
    @lookback ||= score.lookback_in_days
  end
end
