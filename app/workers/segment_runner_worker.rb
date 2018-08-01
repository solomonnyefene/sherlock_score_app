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
    new_subjects_by_segment_id.each do |segment_id, subjects|
      segment = segments.find{ |s| s.id === segment_id }
      id = segment.scope === "account" ? "group_id" : "user_id"
      suffix = segment.scope === "account" ? "groups" : "users"

      begin
        connection.execute('START TRANSACTION')

        # Delete `segment_previous_users`
        connection.query(%[
          DELETE FROM segment_previous_#{suffix} WHERE profile_id = ? AND segment_id = ?;
        ].squish, score_id, segment_id)

        # Move `segment_current_users` -> `segment_previous_users`
        connection.query(%[
          INSERT INTO segment_previous_#{suffix} (segment_id, #{id}, profile_id)
          SELECT segment_id, #{id}, profile_id
          FROM segment_current_#{suffix}
          WHERE profile_id = ? AND segment_id = ?;
        ].squish, score_id, segment_id)

        # Delete `segment_current_users`
        connection.query(%[
          DELETE FROM segment_current_#{suffix} WHERE profile_id = ? AND segment_id = ?;
        ].squish, score_id, segment_id)

        # Insert new users for
        values = subjects.map { |u| "(#{segment_id}, #{u}, #{score_id})" }
        next if values.empty?

        connection.query(%[
          INSERT INTO segment_current_#{suffix} (segment_id, #{id}, profile_id)
          VALUES #{ values.join(",") };
        ].squish)

        connection.execute('COMMIT')
      rescue Exception => e
        connection.execute('ROLLBACK')
        score.error(message: "#{self.class.name} error: #{e.message}")

        raise
      end

      # Log the count of new users.
      count = connection.query(%[
        SELECT COUNT(DISTINCT #{id}) as count
        FROM segment_#{suffix}_joined
        WHERE profile_id = ? AND segment_id = ?;
      ].squish, score_id, segment_id).to_a.first["count"]
      log "#{count} #{suffix} joined segment ##{segment_id}"
    end

    IntegrationRunnerWorker.perform_async(product_id, score_id)

    score.complete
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

  def new_subjects_by_segment_id
    @new_subjects_by_segment_id ||= segments.map { |s| [s.id, new_subjects_by_segment(s)] }.to_h
  end

  def new_subjects_by_segment(segment)
    filter_tree ||= FilterTree::Filter.from_type(
      db: connection,
      timezone: product.timezone,
      profile_id: segment.score_id,
      **segment.config
    )

    connection.subjects_in_segment(segment.scope || "user", filter_tree.to_sql)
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

  def log(message, level = :info)
    Rails.logger.send(level, "#{self.class.name}: #{message}")
  end
end
