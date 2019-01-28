namespace :scores do
  desc 'Scores deleted from app db will be removed from reporting db'
  task cleanup_missing: :environment do |_task|
    Product.find_in_batches.each do |batch|
      batch.each do |product|
        begin
          ReportingDB::Connection.for_product(product) do |db|
            scores = db.query('SELECT DISTINCT profile_id FROM profile_users').pluck('profile_id')
            scores.each do |score|
              next if Score.find_by(id: score)
              DeleteScoreWorker.perform_async(score, product.id)
            end
          end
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
