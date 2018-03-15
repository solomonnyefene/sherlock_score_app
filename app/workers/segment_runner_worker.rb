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

    # Create or get `populations`
    @old_population =  population "old"
    @new_population =  population "new"

    puts "Old population id: #{segment_id}:#{segment_kind}:old"
    puts "New population id: #{segment_id}:#{segment_kind}:new"

    values = users.map { |u| "(#{ new_population['id'] } , #{ u })" }

    puts "Processing #{ values.length } users from most recent segment run."

    begin
      connection.execute('START TRANSACTION')

      # Drop old-old users.
      connection.query(%[
        DELETE FROM population_users
        WHERE population_id = #{ old_population['id'] }
      ].squish)

      # Shift current users to `old`
      connection.query(%[
        UPDATE population_users
        SET population_id = #{ old_population['id'] }
        WHERE population_id = #{ new_population['id'] }
      ].squish)

      # Insert new users.
      connection.query(%[
        INSERT INTO population_users (population_id, user_id)
        VALUES #{ values.join(",") };
      ].squish)

      connection.execute('COMMIT')
    rescue Mysql2::Error
      connection.execute('ROLLBACK')

      raise
    end

    IntegrationRunnerWorker.perform_async(product_id, score_id)

    connection.close
  end

  def users
    @users ||= connection.users_in_custom_segment(filter_tree.to_sql)
  end

  private

  def population(version)
    composite = connection.escape("#{segment_id}:#{segment_kind}:#{version}")

    existing = connection.query(%[
      SELECT * FROM populations WHERE definition =  ? LIMIT 1;
    ].squish, composite).to_a

    return existing.first unless existing.empty?

    connection.query(%[
      INSERT INTO populations (definition)
      VALUES (?);
    ].squish, composite)

    population(version)
  end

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
