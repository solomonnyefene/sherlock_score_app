class ReportingDBRefreshWorker
  include Sidekiq::Worker

  def perform(event_weights)
    ReportingDB::Scores.refresh!(event_weights)
  end
end
