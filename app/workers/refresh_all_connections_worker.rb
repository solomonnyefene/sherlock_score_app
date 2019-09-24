class RefreshAllConnectionsWorker
  include Sidekiq::Worker
  include Sidekiq::Benchmark::Worker

  def perform
    Product.active.each do |product|
      product.scores.each do |score|
        Connections::RefreshWorker.perform_async({ score_id: score.id })
      end
    end
  end
end
