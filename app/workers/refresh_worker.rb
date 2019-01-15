class RefreshWorker
  include Sidekiq::Worker

  sidekiq_options lock: :until_executed

  def perform(score_id)
    score = Score.find(score_id)
    return unless score

    score.transaction do
      ReportingDB::Connection.for_product(score.product) do |db|
        event_ids_with_weights = score.event_weights.map do |pair|
          event_name = pair[:filter][:event]
          event_id = db.id_for_event(event_name)
          raise "No reporting DB event named '#{event_name}'" unless event_id

          {
            id: event_id,
            weight: pair[:weight]
          }
        end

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

          db.refresh!(score_id, event_weights: event_ids_with_weights, lookback: score.lookback)

          score.segments.each do |segment|
            Segments::Collector.new(segment, db).collect
          end
        end
      end

      IntegrationRunnerWorker.perform_async(score_id)
    end
  end
end
