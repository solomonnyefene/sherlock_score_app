class RefreshWorker
  include Sidekiq::Worker
  include Sidekiq::Throttled::Worker

  def perform(score_id)
    @score_id = score_id

    score.start

    db.refresh!(score.id, event_weights: score.event_weights_for_reporting_db)

    # TODO: Remove once profile_users isn't needed
    perform_filter_work
    perform_segment_runner

    db.close
  rescue Mysql2::Error => e
    message = "#{self.class.name}: #{e.message}"

    score.error(message: message)
    Rails.logger.error(message)
  end

  private

  def log(message, level = :info)
    Rails.logger.send(level, "#{self.class.name}: #{message}")
  end

  def db
    @db ||= ReportingDB::Connection.new(score.product.reporting_database)
  end

  def score
    @score ||= Score.find(@score_id)
  end

  def product
    @product ||= score.product
  end

  def user_ids
    @user_ids ||= db.subjects_in_segment("user", filter_tree.to_sql)
  end

  def filter_tree
    @filter_tree ||= FilterTree::Filter.from_type(
      db: db,
      timezone: product.timezone,
      **score.filter.to_h.deep_symbolize_keys
    )
  end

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
      segment = Segment.create(product_id: product.id, default_segment_id: default_segment_id, score_id: score.id)
    end
  end

  def new_subjects_by_segment_id
    @new_subjects_by_segment_id ||= segments.map { |s| [s.id, new_subjects_by_segment(s)] }.to_h
  end

  def new_subjects_by_segment(segment)
    filter_tree ||= FilterTree::Filter.from_type(
      db: db,
      timezone: product.timezone,
      profile_id: segment.score_id,
      **segment.config
    )

    db.subjects_in_segment(segment.scope || "user", filter_tree.to_sql)
  end

  def perform_filter_work
    if score.filter
      raise StandardError, "Segment has invalid filter tree." unless filter_tree.valid?

      begin
        db.execute('START TRANSACTION')

        # Delete relevant `profile_users`
        db.query(%[
          DELETE FROM profile_users WHERE profile_id = ?
        ].squish, score.id)

        # Insert new users for each segment.
        values = user_ids.map do |id|
          "(#{id}, #{score.id})"
        end


        if !values.empty?
          db.query(%[
            INSERT INTO profile_users(user_id, profile_id)
            VALUES #{ values.join(",") };
          ].squish)
        end

        db.execute('COMMIT')
      rescue Exception => e
        db.execute('ROLLBACK')
        score.error(message: "#{self.class.name} error: #{e.message}")

        raise
      end
    else
      begin
        db.execute('START TRANSACTION')

        # Delete relevant `profile_users`
        db.query(%[
          DELETE FROM profile_users WHERE profile_id = ?
        ].squish, score.id)

        db.query(%[
          INSERT INTO profile_users(user_id, profile_id)
          SELECT id as user_id, #{score.id} FROM users;
        ].squish)

        db.execute('COMMIT')
      rescue => e
        db.execute('ROLLBACK')
        score.error(message: "#{self.class.name} error: #{e.message}")

        raise
      end
    end
  end

  def perform_segment_runner
    @product_id = product.id

    seed_default_segments
    new_subjects_by_segment_id.each do |segment_id, subjects|
      segment = segments.find{ |s| s.id === segment_id }
      id = segment.scope === "account" ? "group_id" : "user_id"
      suffix = segment.scope === "account" ? "groups" : "users"

      begin
        db.execute('START TRANSACTION')

        # Delete `segment_previous_users`
        db.query(%[
          DELETE FROM segment_previous_#{suffix} WHERE profile_id = ? AND segment_id = ?;
        ].squish, score.id, segment_id)

        # Move `segment_current_users` -> `segment_previous_users`
        db.query(%[
          INSERT INTO segment_previous_#{suffix} (segment_id, #{id}, profile_id)
          SELECT segment_id, #{id}, profile_id
          FROM segment_current_#{suffix}
          WHERE profile_id = ? AND segment_id = ?;
        ].squish, score.id, segment_id)

        # Delete `segment_current_users`
        db.query(%[
          DELETE FROM segment_current_#{suffix} WHERE profile_id = ? AND segment_id = ?;
        ].squish, score.id, segment_id)

        # Insert new users for
        values = subjects.map { |u| "(#{segment_id}, #{u}, #{score.id})" }
        next if values.empty?

        db.query(%[
          INSERT INTO segment_current_#{suffix} (segment_id, #{id}, profile_id)
          VALUES #{ values.join(",") };
        ].squish)

        db.execute('COMMIT')
      rescue Exception => e
        db.execute('ROLLBACK')
        score.error(message: "#{self.class.name} error: #{e.message}")

        raise
      end

      # Log the count of new users.
      count = db.query(%[
        SELECT COUNT(DISTINCT #{id}) as count
        FROM segment_#{suffix}_joined
        WHERE profile_id = ? AND segment_id = ?;
      ].squish, score.id, segment_id).to_a.first["count"]
      log "#{count} #{suffix} joined segment ##{segment_id}"
    end

    IntegrationRunnerWorker.perform_async(product.id, score.id)

    score.complete
  end
end
