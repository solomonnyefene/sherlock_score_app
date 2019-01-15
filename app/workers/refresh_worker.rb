class RefreshWorker
  include Sidekiq::Worker

  sidekiq_options lock: :until_executed

  def perform(score_id)
    score = Score.find(score_id)
    return unless score

    # refresh profile users
    Refreshers::Profile.refresh(score)

    # refresh and cache user scores
    ReportingDB::Connection.for_product(score.product) do |db|
      db.transaction do
        db.refresh!(score_id, event_weights: score.event_ids_and_weights(db), lookback: score.lookback)
      end
    end

    # refresh segment users/groups
    Refreshers::Segment.refresh_all(score.segments)

    # spawn integration workers
    IntegrationRunnerWorker.perform_async(score_id)
  end
end
