namespace :segments do
  desc 'Maps particle IDs to names'
  task map_names: :environment do
    Product.find_in_batches.each do |batch|
      batch.each do |product|
        begin
          db = ReportingDB::Connection.new(product.reporting_database, product.timezone)

          product.segments.each do |segment|
            tree_params = {
              db: db,
              timezone: product.timezone,
              profile_id: segment.score_id,
              scope: segment.scope,
            }
            translation_tree = FilterTree::Filter.from_type(
              **segment.filter_definition.deep_symbolize_keys,
              **tree_params
            )
            translated_config = translation_tree.to_h

            validation_tree = FilterTree::Filter.from_type(
              **translated_config.deep_symbolize_keys,
              **tree_params
            )

            if validation_tree.valid?
              segment.update(filter_definition: translated_config)
            else
              logfmt = [
                'msg="Error mapping particle IDs to names"',
                "product_id=#{product.id}",
                "segment_id=#{segment.id}",
                "errors=#{validation_tree.errors.full_messages.to_s}",
                "original_config=#{segment.filter_definition.to_json}",
                "translated_config=#{translated_config.to_json}",
              ].join(' ')

              p logfmt
              Rails.logger.error(logfmt)
            end
          end
        rescue Exception => e
          p e.message
          Rails.logger.warn(e.message)
          next
        ensure
          db&.close
        end
      end
    end
  end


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
        db = ReportingDB::Connection.new(product.reporting_database, product.timezone)
        begin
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

              db.query(%[
                DELETE FROM #{table}
                WHERE segment_id IN (#{orphan_ids.join(', ')});
              ].squish)
            end
          end

        rescue Mysql2::Error => e
          Rails.logger.warn(e.message)
          next
        ensure
          db.close
        end
      end
    end
  end
end
