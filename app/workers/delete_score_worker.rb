class DeleteScoreWorker
  include Sidekiq::Worker

  def perform(score_id, product_id)
    product = Product.find(product_id)

    ReportingDB::Connection.for_product(product) do |db|
      db.transaction do
        db.delete_score(score_id)
      end
    end
  rescue Mysql2::Error => e
    log(e.message, :error)
  end

  private

  def log(message, level = :info)
    logger.send(level, "#{self.class.name}: #{message}")
  end
end
