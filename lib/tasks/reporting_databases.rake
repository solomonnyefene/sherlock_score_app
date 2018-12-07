namespace :reporting_databases do
  desc 'Use reporting databases from the ETL'
  task use_etl: :environment do |_task|
    Product.find_in_batches.each do |batch|
      batch.each do |product|
        product.update(reporting_database: "score_data_#{product.km_product_id}")
      end
    end
  end

  desc 'Use reporting databases from the pipeline'
  task use_pipeline: :environment do |_task|
    Product.find_in_batches.each do |batch|
      batch.each do |product|
        pipeline_db = "sherlock_data_#{product.km_key}"
        etl_db = "score_data_#{product.km_product_id}"

        begin
          db = ReportingDB::Connection.new(product.reporting_database, product.timezone)

          # port across user_blacklist
          db.execute(%[
            INSERT IGNORE INTO #{pipeline_db}.user_blacklist
            SELECT n.id FROM #{etl_db}.user_blacklist b
            INNER JOIN #{etl_db}.users u ON u.id = b.user_id
            INNER JOIN #{pipeline_db}.users n ON n.tracking_id = u.tracking_id
          ].squish)

          # port across group_blacklist
          db.execute(%[
            INSERT IGNORE INTO #{pipeline_db}.group_blacklist
            SELECT n.id FROM #{etl_db}.group_blacklist b
            INNER JOIN #{etl_db}.groups g ON g.id = b.group_id
            INNER JOIN #{pipeline_db}.groups n ON n.tracking_id = g.tracking_id
          ].squish)

          # port across segment_current_users
          db.execute(%[
            INSERT IGNORE INTO #{pipeline_db}.segment_current_users
            SELECT segment_id, n.id, profile_id
            FROM #{etl_db}.segment_current_users s
            INNER JOIN #{etl_db}.users u ON s.user_id = u.id
            INNER JOIN #{pipeline_db}.users n ON n.tracking_id = u.tracking_id
          ].squish)

          # port across segment_current_groups
          db.execute(%[
            INSERT IGNORE INTO #{pipeline_db}.segment_current_groups
            SELECT segment_id, n.id, profile_id
            FROM #{etl_db}.segment_current_groups s
            INNER JOIN #{etl_db}.groups g ON s.group_id = g.id
            INNER JOIN #{pipeline_db}.groups n ON n.tracking_id = g.tracking_id
          ].squish)

        rescue Mysql2::Error => e
          Rails.logger.warn(e.message)
          next
        ensure
          db&.close
        end

        product.update(reporting_database: pipeline_db)
      end
    end
  end
end
