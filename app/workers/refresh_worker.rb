class RefreshWorker
  include Sidekiq::Worker

  sidekiq_options queue: :interactive,
                  lock: :until_executed,
                  on_conflict: :log

  def perform(score_id)
    score = Score.find(score_id)
    return unless score&.account&.subscription&.in_good_standing?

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
    rescue Mysql2::Error
      (retries += 1) < 5 ? retry : raise
    end
  end
end
