namespace :segments do
  desc 'Removes orphaned segments'
  task cull_orphaned: :environment do
    segment_tables = %w[
      segment_current_users
      segment_previous_users
      segment_current_groups
      segment_previous_groups
    ]

    Product.find_in_batches.each do |batch|
      batch.each do |product|
        begin
          db = ReportingDB::Connection.new(product.reporting_database, product.timezone)

          existing_segments = product.segments.pluck(:id)

          product.scores.each do |score|
            segment_tables.each do |table|
              segment_ids = db.query(%[
                SELECT DISTINCT(segment_id)
                FROM #{table}
                WHERE profile_id = ?;
              ].squish, score.id).map { |result| result['segment_id'] }

              orphan_ids = segment_ids.select do |id|
                !existing_segments.include?(id)
              end

              if orphan_ids && !orphan_ids.empty?
                db.query(%[
                  DELETE FROM #{table}
                  WHERE segment_id IN (#{orphan_ids.join(', ')});
                ].squish)
              end
            end
          end

          db.close
        rescue Mysql2::Error => e
          Rails.logger.warn(e.message)
          next          
        end
      end
    end
  end
end
