namespace :segments do
  desc 'Repairs segments'
  task repair: :environment do
    Segment.where.not(default_segment_id: nil).destroy_all
    Segment.default.destroy_all

    Score.find_in_batches do |batch|
      batch.each do |score|
        Segment.create_defaults_for(score)
      end
    end

    Segment.where(default_segment_id: nil).each do |segment|
      segment.update(
        default: segment.default || false,
        scope: segment.scope || segment.config[:scope] || 'user',
        filter_definition: segment.config.except(:scope)
      )
    end

    Score.all.pluck(:id).each do |id|
      RefreshWorker.perform_async(id)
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
        db = ReportingDB::Connection.new(product.reporting_database)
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

  desc 'Redefines default segments'
  task redefine: :environment do
    trending = ['Red Hot 🔥', 'Ice Cold ❄️'].freeze
    threshold = 10.to_s.freeze

    Product.find_in_batches.each do |batch|
      batch.each do |product|
        db = ReportingDB::Connection.new(product.reporting_database)

        begin
          product.segments.default.where(name: trending).each do |segment|
            filter_definition = segment.config
            filter_definition[:operands][0][:comparison_string] = threshold

            if segment.update(filter_definition: filter_definition)
              SingleSegmentWorker.perform_async(segment.id)
            else
              Rails.logger.warn(
                "command='rake segments:redefine' warning='unable to update segment' id='#{segment.id}' errors='#{segment.errors.full_messages.join(', ')}'"
              )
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
