class RefreshAllScoresWorker
  include Sidekiq::Worker

  def perform
    Score.find_in_batches.each do |batch|
      batch.each do |score|
        RefreshWorker.perform_async(score.id)
      end
    end
  end
end
