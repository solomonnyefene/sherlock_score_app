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
    Score.find_in_batches.each do |batch|
      batch.each do |score|
        Rails.logger.info("Submitting async refresh job for score profile #{score.id}")
        RefreshWorker.perform_async(score.id)
      end
    end
  end

  desc 'Maps particle IDs to names'
  task map_config_names: :environment do
    Product.find_in_batches.each do |batch|
      batch.each do |product|
        begin
          db = ReportingDB::Connection.new(product.reporting_database, product.timezone)

          product.scores.each do |score|
            tree_params = {
              db: db,
              timezone: product.timezone,
            }
            translation_tree = FilterTree::ScoreConfig.new(
              **score.config.deep_symbolize_keys,
              **tree_params
            )
            translated_config = translation_tree.to_h

            validation_tree = FilterTree::ScoreConfig.new(
              **translated_config.deep_symbolize_keys,
              **tree_params
            )

            if validation_tree.valid?
              score.update(config: translated_config)
            else
              logfmt = [
                'msg="Error mapping particle IDs to names"',
                "product_id=#{product.id}",
                "score_id=#{score.id}",
                "errors=#{validation_tree.errors.full_messages.to_s}",
                "original_config=#{score.config.to_json}",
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

  desc 'Maps particle IDs to names'
  task map_filter_names: :environment do
    Product.find_in_batches.each do |batch|
      batch.each do |product|
        begin
          db = ReportingDB::Connection.new(product.reporting_database, product.timezone)

          product.scores.each do |score|
            next unless score.filter.present?

            tree_params = {
              db: db,
              timezone: product.timezone,
              profile_id: score.id,
              scope: 'user',
            }
            translation_tree = FilterTree::Filter.from_type(
              **score.filter.deep_symbolize_keys,
              **tree_params
            )
            translated_config = translation_tree.to_h

            validation_tree = FilterTree::Filter.from_type(
              **translated_config.deep_symbolize_keys,
              **tree_params
            )

            if validation_tree.valid?
              score.update(filter: translated_config)
            else
              logfmt = [
                'msg="Error mapping particle IDs to names"',
                "product_id=#{product.id}",
                "score_id=#{score.id}",
                "errors=#{validation_tree.errors.full_messages.to_s}",
                "original_config=#{score.filter.to_json}",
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
end
