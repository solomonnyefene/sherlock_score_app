class RefreshWorker
  include Sidekiq::Worker

  sidekiq_options lock: :until_executed

  def perform(score_id)
    score = Score.find(score_id)
    return unless score

    Refreshers::ProfileUsers.refresh(score)
    Refreshers::ScoreCache.refresh(score)
    Refreshers::SegmentSubjects.refresh_all(score.segments)

    IntegrationRunnerWorker.perform_async(score_id)
  end
end
