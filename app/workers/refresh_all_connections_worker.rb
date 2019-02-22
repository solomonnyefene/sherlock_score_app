class RefreshAllConnectionsWorker
  include Sidekiq::Worker

  def perform
    Score.find_in_batches.each do |batch|
      batch.each do |score|
        Connections::RefreshWorker.perform_async(score.id)
      end
    end
  end
end
