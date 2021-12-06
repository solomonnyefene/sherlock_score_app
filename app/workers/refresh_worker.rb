class RefreshWorker
  include Sidekiq::Worker
  include Sidekiq::Throttled::Worker

  sidekiq_options queue: :interactive,
                  retry: 5

  sidekiq_throttle({
    concurrency: {
      limit: 1,
      ttl: 1.hour.to_i,
      key_suffix: ->(score_ids) do
        Score.find(score_ids.first)&.product_id
      end,
    },
  })

  def perform(score_ids)
    # temporary until current queue clears
    score_ids = score_ids.is_a?(Integer) ? [score_ids] : score_ids
    return if score_ids.blank?
    if score_ids.length > 1
      score_ids.each do |score_id|
        RefreshWorker.perform_async([score_id])
      end
      return
    end
    scores = Score.where(id: score_ids)
    return unless scores.present?
    
    scores.each do |score|
      next unless score&.account&.subscription&.in_good_standing?
      logger.info("RefreshWorker running in_good_standing score_ids=#{score_ids.join(",")}") # temp for debugging
      execute_refreshes(score)
    end
  end

  private

  def execute_refreshes(score)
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

      logger.info("RefreshWorker complete score_ids=#{score.id}") # temp for debugging
    rescue Mysql2::Error
      if (retries += 1) < 10
        sleep retries
        retry
      else
        logger.warn("RefreshWorker Mysql2::Error score_ids=#{score.id}")
        raise
      end
    end
  end
end
