namespace :slack do
  desc 'Limits each product to a single scoring profile in Slack'
  task limit: :environment do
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
end
