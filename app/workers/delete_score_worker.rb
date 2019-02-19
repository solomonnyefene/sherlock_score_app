class DeleteScoreWorker
  include Sidekiq::Worker

  def perform(score_id, product_id)
    product = Product.find(product_id)

    product.query do |query|
      query.misc.delete_score(score_id)
    end
  rescue Mysql2::Error => e
    log(e.message, :error)
    raise
  end

  private

  def log(message, level = :info)
    logger.send(level, "#{self.class.name}: #{message}")
  end
end
