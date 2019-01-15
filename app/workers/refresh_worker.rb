class RefreshWorker
  include Sidekiq::Worker

  sidekiq_options lock: :until_executed

  def perform(score_id)
    score = Score.find(score_id)
    return unless score

    # collect users in the scoring profile
    Collectors::Profile.collect(score)

    ReportingDB::Connection.for_product(score.product) do |db|
      # refresh and cache user scores
      db.transaction do
        db.refresh!(score_id, event_weights: score.event_ids_and_weights(db), lookback: score.lookback)
      end

      # collect users/groups in each linked segment
      score.segments.each do |segment|
        Collectors::Segment.new(segment, db).collect
      end
    end

    # spawn integration workers
    IntegrationRunnerWorker.perform_async(score_id)
  end
end
