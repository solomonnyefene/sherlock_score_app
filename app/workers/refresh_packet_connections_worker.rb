class RefreshPacketConnectionsWorker
  include Sidekiq::Worker

  def perform
    Product.find(279).scores.each do |score|
      Connections::RefreshWorker
        .perform_async({ integrations: %i[hubspot], score_id: score.id })
    end
  end
end
