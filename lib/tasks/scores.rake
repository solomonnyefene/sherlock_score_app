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

  desc 'Replace default segments for all scores'
  task replace_default_segments: :environment do
    Product.find_in_batches.each do |batch|
      batch.each do |product|
        begin
          connection = ReportingDB::Connection.new(product.reporting_database, product.timezone)

          scores = connection.query(%[
            SELECT DISTINCT(profile_id) FROM profile_users;
          ].squish)

          scores.each do |score|
            score = Score.find_by(id: score['profile_id'])
            next if !score
            
            Rails.logger.info("Replacing default segments for score profile #{score.id}")

            transaction = ActiveRecord::Base.transaction do
              score.segments.where(default: true).destroy_all
              Segment.create_defaults_for(score)
            end
    
            if transaction
              Rails.logger.info("Success. Submitting async refresh job for score profile #{score.id}")
              RefreshWorker.perform_async(score.id)
            else
              Rails.logger.warn("Error replacing default segments for score profile #{score.id}")
              puts transaction
            end
          end

          connection.close
        rescue Mysql2::Error => e
          Rails.logger.warn(e.message)
          next
        end
      end
    end
  end
end
