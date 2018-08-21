class DeleteScoreWorker
  include Sidekiq::Worker
  include Sidekiq::Throttled::Worker

  def perform(score_id, product_id)
    @product_id = product_id

    db.delete_score(score_id)
  rescue Mysql2::Error => e
    begin
      db.execute('ROLLBACK')
    rescue Mysql2::Error => e
      Rails.logger.error("failed to rollback transaction: #{e.message}")
    end
    message = "#{self.class.name}: #{e.message}"

    Rails.logger.error(message)
  ensure
    db.close
  end

  private

  def product
    @product ||= Product.find(@product_id)
  end

  def log(message, level = :info)
    Rails.logger.send(level, "#{self.class.name}: #{message}")
  end

  def db
    @db ||= ReportingDB::Connection.new(product.reporting_database)
  end
end
