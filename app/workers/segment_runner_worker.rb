# Gets all users in a segment and updates the population tables in the reporting DB.

class SegmentRunnerWorker
  include Sidekiq::Worker
  include Sidekiq::Throttled::Worker

  sidekiq_options :queue => :segment_runner

  sidekiq_throttle({
    concurrency: { limit: 1 },
  })

  attr_reader :product_id, :segment_id, :score_id, :segment_kind, :old_population, :new_population

  def perform(product_id, score_id, segment_kind, segment_id)
    @product_id = product_id
    @score_id = score_id
    @segment_id = segment_id
    @segment_kind = segment_kind


    new_users = users.map { |u| "(#{ segment_id } , '#{ segment_kind }', #{ u }, 1)" }

    puts "Processing #{ new_users.length } users from most recent segment (#{ segment_id }, #{ segment_kind }) run."

    begin
      connection.execute('START TRANSACTION')

      # Drop old-old users.
      connection.query(%[
        DELETE FROM segment_users
        WHERE segment_id = ?
          AND segment_kind = ?
          AND new = 0;
      ].squish, segment_id, segment_kind)

      # Shift current users to `old`
      connection.query(%[
        UPDATE segment_users
        SET new = 0
        WHERE segment_id = ?
          AND segment_kind = ?
          AND new = 1;
      ].squish, segment_id, segment_kind)

      # Insert new users.
      connection.query(%[
        INSERT INTO segment_users (segment_id, segment_kind, user_id, new)
        VALUES #{ new_users.join(",") };
      ].squish)

      connection.execute('COMMIT')
    rescue Mysql2::Error
      connection.execute('ROLLBACK')

      raise
    end

    #IntegrationRunnerWorker.perform_async(product_id, score_id)

    connection.close
  end

  def users
    @users ||= connection.users_in_custom_segment(filter_tree.to_sql)
  end

  private

  def filter_tree
    @filter_tree ||= FilterTree::Filter.from_type(
      db: connection,
      timezone: product.timezone,
      **segment.config
    )
  end

  def connection
    @connection ||= ReportingDB::Connection.new(product.reporting_database)
  end

  def db
    @db ||= product.reporting_database
  end

  def product
    @product ||= Product.find_by(id: product_id)
  end

  def score
    @score ||= Score.find(score_id)
  end

  def segment
    @segment ||= segment_kind === 'custom' ? Segment.find(segment_id) : DefaultSegments.new(score.id).find(segment_id)
  end

  def lookback
    @lookback ||= score.lookback_in_days
  end
end
