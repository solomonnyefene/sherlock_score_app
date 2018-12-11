class DeleteScoreWorker
  include Sidekiq::Worker

  def perform(score_id, product_id)
    @product_id = product_id

    db.transaction do
      db.delete_score(score_id)
    end
  rescue Mysql2::Error => e
    log(e.message, :error)
  ensure
    db.close
  end

  private

  def product
    @product ||= Product.find(@product_id)
  end

  def log(message, level = :info)
    logger.send(level, "#{self.class.name}: #{message}")
  end

  def db
    @db ||= ReportingDB::Connection.new(product.reporting_database, product.timezone)
  end
end
