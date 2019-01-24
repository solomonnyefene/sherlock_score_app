namespace :scores do
  desc 'Scores deleted from app db will be removed from reporting db'
  task cleanup_missing: :environment do |_task|
    Product.find_in_batches.each do |batch|
      batch.each do |product|
        begin
          connection = ReportingDB::Connection.new(product.reporting_database, product.timezone)

          scores = connection.query('SELECT DISTINCT(profile_id) FROM profile_users')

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

  desc 'Migrate default segments for all scores'
  task migrate_default_segments: :environment do
    Product.find_in_batches.each do |batch|
      batch.each do |product|
        begin
          connection = ReportingDB::Connection.new(product.reporting_database, product.timezone)

          Score.where(product_id: product.id).each do |score|
            Rails.logger.info("Patching default segments for score profile #{score.id}")

            transaction = ActiveRecord::Base.transaction do
              default_segments = score.segments.where(default: true).all

              # Patch the New users / New groups segments
              new_segments = default_segments.select { |s| s.name.starts_with?('✨ New') }
              new_segments.each do |segment|
                preset = segment.config[:operands][0][:date_range][:preset]

                if preset == 'score_lookback'
                  # skip segments that have already been migrated
                  next
                elsif preset != "last_#{score.lookback}_days"
                  # delete the duplicates; retain the one that matches the score lookback
                  segment.destroy
                else
                  # replace "last_N_days" with "score_lookback"
                  segment.update(
                    filter_definition: {
                      type: 'and',
                      operands: [
                        {
                          date_range: {
                            type: 'preset',
                            preset: 'score_lookback'
                          },
                          score_id: score.id,
                          type: 'signed_up_at'
                        }
                      ]
                    }
                  )
                end
              end

              # Patch the Least engaged segments
              least_engaged_segments = default_segments.select { |s| s.name == 'Least engaged' }
              least_engaged_segments.each do |segment|
                # skip segments that have already been migrated
                next if segment.config[:operands].length == 2

                # add an additional "score > 0" clause
                segment.update(
                  filter_definition: {
                    type: 'and',
                    operands: [
                      {
                        negate: false,
                        comparison_mode: 'greater_than',
                        score_id: score.id,
                        comparison_string: 0,
                        type: 'score'
                      },
                      {
                        negate: false,
                        comparison_mode: 'less_than',
                        score_id: score.id,
                        comparison_string: 25,
                        type: 'score'
                      }
                    ]
                  }
                )
              end

              # Add the Active today segments
              active_today_segments = default_segments.select { |s| s.name == 'Active today' }
              if active_today_segments.empty?
                %w(user account).each do |scope|
                  Segment.create(
                    name: 'Active today',
                    score_id: score.id,
                    product_id: product.id,
                    default: true,
                    scope: scope,
                    filter_definition: {
                      type: 'and',
                      operands: [
                        {
                          date_range: {
                            type: 'preset',
                            preset: 'today'
                          },
                          score_id: score.id,
                          type: 'last_active'
                        }
                      ]
                    },
                    status: :completed,
                    status_changed_at: Time.current
                  )
                end
              end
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
