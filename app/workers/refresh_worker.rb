class RefreshWorker
  include Sidekiq::Worker

  sidekiq_options queue: 'interactive', lock: :until_executed

  def perform(score_id)
    score = Score.find(score_id)
    return unless score&.account&.subscription&.in_good_standing?

    score.transaction do
      Refreshers::ProfileUsers.refresh(score)
      Refreshers::UserScore.refresh(score)
      Refreshers::GroupScore.refresh(score)
      Refreshers::Segment.refresh_all(score.segments)
    end
  end
end
