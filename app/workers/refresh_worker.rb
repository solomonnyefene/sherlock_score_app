# Gets all users in a segment and updates the population tables in the reporting DB.

class RefreshWorker
  include Sidekiq::Worker
  include Sidekiq::Throttled::Worker

  def perform(score_id)
    @score_id = score_id

    score.start

    db.refresh!(score.id, event_weights: score.event_weights_for_reporting_db)
    db.close

    ScoreFilterWorker.perform_async(score.id)
  rescue Mysql2::Error => e
    message = "#{self.class.name}: #{e.message}"

    score.error(message: message)
    Rails.logger.error(message)
  end

  private

  def score
    @score ||= Score.find(@score_id)
  end

  def db
    @db ||= ReportingDB::Connection.new(score.product.reporting_database)
  end
end
