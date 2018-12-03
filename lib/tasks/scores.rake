namespace :scores do
  desc 'Scores deleted from app db will be removed from reporting db'
  task cleanup_missing: :environment do |_task|
    Product.find_in_batches.each do |batch|
      batch.each do |product|
        begin
          connection = ReportingDB::Connection.new(product.reporting_database, product.timezone)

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
    RefreshAllScoresWorker.perform_async
  end
end
