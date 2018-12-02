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
        product.update(reporting_database: "sherlock_data_#{product.km_key}")
      end
    end
  end
end
