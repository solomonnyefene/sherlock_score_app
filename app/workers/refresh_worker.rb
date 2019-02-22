class RefreshWorker
  include Sidekiq::Worker

  sidekiq_options queue: 'interactive', lock: :until_executed

  def perform(score_id)
    score = Score.find(score_id)
    return unless score&.account&.subscription&.in_good_standing?

    Refreshers::ProfileUsers.refresh(score)
    Refreshers::UserScore.refresh(score)
    Refreshers::GroupScore.refresh(score)
    Refreshers::Segment.refresh_all(score.segments)

    unless ENV['RUNNING_ENV'] == 'prod'
      # it's not sufficient using Rails.env.production? here since staging and production
      # both have RAILS_ENV=production, and staging data is synced with production
      Connections::IntegrationRunnerWorker.perform_async(score_id)
    end
  end
end
