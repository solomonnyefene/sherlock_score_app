class RefreshWorker
  include Sidekiq::Worker
  include Sidekiq::Benchmark::Worker

  sidekiq_options queue: 'interactive', lock: :until_executed

  def perform(score_id)
    benchmark do |bm|
      bm.find_score do
        score = Score.find(score_id)
        return unless score&.account&.subscription&.in_good_standing?
      end

      score.transaction do
        score.product.query_connection do |connection|
          connection.transaction do
            bm.refresh_profile do
              Refreshers::ProfileUsers.new(score, connection).refresh
            end
            bm.refresh_user_score do
              Refreshers::UserScore.new(score, connection).refresh
            end
            bm.refresh_group_score do
              Refreshers::GroupScore.new(score, connection).refresh
            end

            score.segments.each do |segment|
              bm.refresh_segment do
                segment.transaction do
                  Refreshers::Segment.new(segment, connection).refresh
                end
              end
            end
          end
        end
      end
    end
  end
end
