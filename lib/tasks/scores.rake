namespace :scores do

  desc 'Fix scores missing config or invalid'
  task fix: :environment do |_task|
    Product.find_in_batches.each do |batch|
      batch.each do |product|
        begin
          connection = ReportingDB::Connection.new(product.reporting_database)

          product.scores.each do |score|
            event_weights = connection.event_weights(score.id)

            config = {
              event_weights: event_weights.map do |pair|
                next if pair['weight'] == 0.0

                {
                  weight: pair['weight'],
                  filter: { type: 'event', event: pair['id'] }
                }
              end.compact,
              lookback: score.lookback * 24 * 60 * 60 * 1000
            }

            score_for_product = "score #{score.id} for product #{product.id}"

            if config[:event_weights].present? && score.update(config: config)
              Rails.logger.warn("Updated #{score_for_product}")
            else
              score.destroy
              Rails.logger.warn("Destroyed #{score_for_product}")
            end
          end

          connection.close
        rescue Mysql2::Error => e
          Rails.logger.warn(e)
          next
        end
      end
    end
  end

  desc 'Scores deleted from app db will be removed from reporting db'
  task cleanup_missing: :environment do |_task|
    Product.find_in_batches.each do |batch|
      batch.each do |product|
        begin
          connection = ReportingDB::Connection.new(product.reporting_database)

          scores = connection.query(%[
            SELECT DISTINCT(profile_id) FROM profile_users;
          ].squish)

          scores.each do |score|
            next if Score.find_by(id: score['profile_id'])
            DeleteScoreWorker.perform_async(score['profile_id'], product.id)
          end

          connection.close
        rescue Mysql2::Error => e
          Rails.logger.warn(e.message)
          next
        end
      end
    end
  end

  desc 'Refresh all scores'
  task refresh: :environment do |_task|
    Product.find_in_batches.each do |batch|
      batch.each do |product|
        begin
          db = ReportingDB::Connection.new(product.reporting_database)

          product.scores.each do |score|
            RefreshWorker.perform_async(score.id)
          end
        rescue Mysql2::Error => e
          Rails.logger.warn(e.message)
        ensure
          db.close
        end
      end
    end
  end
end
