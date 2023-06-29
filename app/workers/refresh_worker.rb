class RefreshWorker
  include Sidekiq::Worker
  include Sidekiq::Throttled::Worker

  sidekiq_options queue: :refreshworkers,
                  retry: 5,
                  lock: :until_and_while_executing,
                  on_conflict: :reject,
                  lock_ttl: 2.hours

  # sidekiq_throttle({
  #   concurrency: {
  #     limit: 1,
  #     ttl: 1.hour.to_i,
  #     key_suffix: ->(score_ids) do
  #       Score.find(score_ids.first)&.product_id
  #     end,
  #   },
  # })

  def perform(score_ids, use_replica = true, update_user_groups = false)
    # temporary until current queue clears
    score_ids = score_ids.is_a?(Integer) ? [score_ids] : score_ids
    return if score_ids.blank?
    scores = Score.where(id: score_ids)
    return unless scores.present?

    scores.each do |score|
      next unless score&.account&.subscription&.in_good_standing?
      refresh = Refresh.create(score: score, status: Refresh::ENQUEUED)
      logger.info("RefreshWorker running in_good_standing score_ids=#{score_ids.join(",")}") # temp for debugging
      execute_refreshes(score, use_replica, refresh, update_user_groups)
    end
  end

  private

  def execute_refreshes(score, use_replica = true, refresh, update_user_groups)
    retries = 0
    begin
      refresh.update(status: Refresh::RUNNING)
      score.transaction do
        score.product.query_connection(use_replica: false) do |connection|
          Refreshers::UserGroups.new(score.product, connection, full_refresh: true).refresh if update_user_groups
          connection.transaction do
            Refreshers::ProfileUsers.new(score, connection).refresh
            GC.start
            Refreshers::UserScore.new(score, connection).refresh
            GC.start
            Refreshers::GroupScore.new(score, connection).refresh
            GC.start
            score.segments.each do |segment|
              segment.transaction do
                Refreshers::Segment.new(segment, connection).refresh
                GC.start
              end
            end
          end
        end
      end
      refresh.update(status: Refresh::COMPLETED)
      logger.info("RefreshWorker complete score_ids=#{score.id}") # temp for debugging
      Logging::ApiLogger.log(channel: "RefreshWorker", direction: "up", payload: "RefreshWorker complete score_ids=#{score.id}", response_code: "Starting #{Time.now}", account_id: nil, score_id: nil, response: "")
      score.update_attribute(:last_refreshed_at, Time.now)
    rescue Mysql2::Error => error
      refresh.update(status: Refresh::FAILED)
      if (retries += 1) < 10
        Logging::ApiLogger.log(channel: "RefreshWorker", direction: "up", payload: "RefreshWorker Mysql2::Error score_ids=#{score.id} #{error.to_s}", response_code: "Starting #{Time.now}", account_id: nil, score_id: nil, response: "")
        sleep retries
        retry
      else
        logger.warn("RefreshWorker Mysql2::Error score_ids=#{score.id}")
        Logging::ApiLogger.log(channel: "RefreshWorker", direction: "up", payload: "RefreshWorker Mysql2::Error score_ids=#{score.id} #{error.to_s}", response_code: "Starting #{Time.now}", account_id: nil, score_id: nil, response: "")
        raise
      end
    end
  end
end
