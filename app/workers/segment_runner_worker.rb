# Gets all users in a segment and updates the population tables in the reporting DB.

class SegmentRunnerWorker
  include Sidekiq::Worker
  include Sidekiq::Throttled::Worker

  sidekiq_options :queue => :segment_runner

  sidekiq_throttle({
    concurrency: { limit: 1 },
  })

  attr_reader :product_id, :segment_id, :score_id, :segment_kind, :old_population, :new_population, :new_default_segment_count

  def perform(product_id, score_id)
    @product_id = product_id
    @score_id = score_id

    seed_default_segments
    new_users_by_segment_id

    begin
      connection.execute('START TRANSACTION')

      # Delete `segment_previous_users`
      connection.query(%[
        DELETE FROM segment_previous_users WHERE profile_id = ?;
      ].squish, score_id)

      # Move `segment_current_users` -> `segment_previous_users`
      connection.query(%[
        INSERT INTO segment_previous_users (segment_id, user_id, profile_id)
        SELECT segment_id, user_id, profile_id
        FROM segment_current_users
        WHERE profile_id = ?;
      ].squish, score_id)

      # Delete `segment_current_users`
      connection.query(%[
        DELETE FROM segment_current_users WHERE profile_id = ?;
      ].squish, score_id)

      # Insert new users for each segment.
      new_users_by_segment_id.each do |id, users|
        values = users.map { |u| "(#{id}, #{u}, #{score_id})" }
        next if values.empty?

        connection.query(%[
          INSERT INTO segment_current_users (segment_id, user_id, profile_id)
          VALUES #{ values.join(",") };
        ].squish)
      end

      connection.execute('COMMIT')
    rescue
      connection.execute('ROLLBACK')

      raise
    end

    IntegrationRunnerWorker.perform_async(product_id, score_id)

    connection.close
  end

  private

  def segments
    @segments ||= Segment.where(product_id: product.id)
  end

  def seed_default_segments
    default_segment_ids = DefaultSegments.new(score.id).all.map { |s| s[:id] }

    existing_default_segments = score.segments.where.not(default_segment_id: nil)
    existing_default_segment_ids = existing_default_segments.map { |s| s.default_segment_id }

    missing_default_segment_ids = default_segment_ids - existing_default_segment_ids

    missing_default_segment_ids.each do |default_segment_id|
      puts "Creating default segment."
      segment = Segment.create(product_id: product_id, default_segment_id: default_segment_id, score_id: score.id)
    end
  end

  def new_users_by_segment_id
    user_segments = segments.select { |s| !s.filter_definition[:scope] || s.filter_definition[:scope] == "user"  }

    @new_users_by_segment_id ||= user_segments.map { |s| [s.id, new_users_by_segment(s)] }.to_h
  end

  def new_users_by_segment(segment)
    filter_tree ||= FilterTree::Filter.from_type(
      db: connection,
      timezone: product.timezone,
      **segment.config
    )

    return [] unless filter_tree.user_segment?

    connection.subjects_in_custom_segment("user", filter_tree.to_sql)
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
end
