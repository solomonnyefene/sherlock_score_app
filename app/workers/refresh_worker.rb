class RefreshWorker
  include Sidekiq::Worker
  include Sidekiq::Throttled::Worker

  sidekiq_options queue: :interactive,
                  lock: :until_executed,
                  on_conflict: :log,
                  retry: 5

  sidekiq_throttle({
    concurrency: {
      limit: 4
    }
  })

  def perform(score_id)
    score = Score.find(score_id)
    logger.info("RefreshWorker initialized score_id=#{score_id}") # temp for debugging
    return unless score&.account&.subscription&.in_good_standing?
    logger.info("RefreshWorker running in_good_standing score_id=#{score_id}") # temp for debugging

    retries = 0
    begin
      score.transaction do
        score.product.query_connection do |connection|
          connection.transaction do
            Refreshers::ProfileUsers.new(score, connection).refresh
            Refreshers::UserScore.new(score, connection).refresh
            Refreshers::GroupScore.new(score, connection).refresh

            score.segments.each do |segment|
              segment.transaction do
                Refreshers::Segment.new(segment, connection).refresh
              end
            end
          end
        end
      end

      logger.info("RefreshWorker complete score_id=#{score_id}") # temp for debugging
    rescue Mysql2::Error
      if (retries += 1) < 10
        sleep retries
        retry
      else
        logger.warn("RefreshWorker Mysql2::Error score_id=#{score_id}")
        raise
      end
    end
  end
end
