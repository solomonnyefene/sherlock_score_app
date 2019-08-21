class DeleteScoreWorker
  include Sidekiq::Worker
  include Sidekiq::Benchmark::Worker

  def perform(score_id, product_id)
    product = Product.find(product_id)

    product.query do |query|
      query.misc.delete_score(score_id)
    end
  end
end
