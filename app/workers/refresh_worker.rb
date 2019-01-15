class RefreshWorker
  include Sidekiq::Worker

  sidekiq_options lock: :until_executed

  def perform(score_id)
    score = Score.find(score_id)
    return unless score

    ReportingDB::Connection.for_product(score.product) do |db|
      score.transaction do
        db.transaction do
          filter_tree = score.filter_tree(db)
          raise "Score has invalid filter tree" if filter_tree && !filter_tree.valid?

          db.query('DELETE FROM profile_users WHERE profile_id = ?', score_id)

          if filter_tree
            db.query(%[
              INSERT IGNORE INTO profile_users (user_id, profile_id)
              SELECT user_id, #{score_id} FROM (#{filter_tree.to_sql}) subjects
            ])
          else
            db.query(%[
              INSERT INTO profile_users(user_id, profile_id)
              SELECT id as user_id, #{score_id} FROM users
            ])
          end

          db.refresh!(score_id, event_weights: score.event_ids_and_weights(db), lookback: score.lookback)

          score.segments.each do |segment|
            Segments::Collector.new(segment, db).collect
          end
        end
      end
    end

    IntegrationRunnerWorker.perform_async(score_id)
  end
end
