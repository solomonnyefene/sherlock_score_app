class SingleSegmentWorker
  include Sidekiq::Worker
  include Sidekiq::Throttled::Worker

  attr_reader :segment

  def perform(id)
    @segment = Segment.find_by(id: id)
    return unless @segment

    db.execute('START TRANSACTION')
    perform_segment_runner
    db.execute('COMMIT')

  rescue Mysql2::Error => e
    db.execute('ROLLBACK')
    Rails.logger.error("#{self.class.name}: #{e.message}")
  end

  private

  def perform_segment_runner
    id = segment.scope === "account" ? "group_id" : "user_id"
    suffix = segment.scope === "account" ? "groups" : "users"
    subjects = new_subjects_by_segment(segment)

    # Delete `segment_previous_users`
    db.query(%[
      DELETE FROM segment_previous_#{suffix} WHERE profile_id = ? AND segment_id = ?;
    ].squish, segment.score_id, segment.id)

    # Move `segment_current_users` -> `segment_previous_users`
    db.query(%[
      INSERT INTO segment_previous_#{suffix} (segment_id, #{id}, profile_id)
      SELECT segment_id, #{id}, profile_id
      FROM segment_current_#{suffix}
      WHERE profile_id = ? AND segment_id = ?;
    ].squish, segment.score_id, segment.id)

    # Delete `segment_current_users`
    db.query(%[
      DELETE FROM segment_current_#{suffix} WHERE profile_id = ? AND segment_id = ?;
    ].squish, segment.score_id, segment.id)

    # Insert new users for
    values = subjects.map { |u| "(#{segment.id}, #{u}, #{segment.score_id})" }
    return if values.empty?

    db.query(%[
      INSERT INTO segment_current_#{suffix} (segment_id, #{id}, profile_id)
      VALUES #{ values.join(",") };
    ].squish)

    # Log the count of new users.
    count = db.query(%[
      SELECT COUNT(DISTINCT #{id}) as count
      FROM segment_#{suffix}_joined
      WHERE profile_id = ? AND segment_id = ?;
    ].squish, segment.score_id, segment.id).to_a.first["count"]
    log "#{count} #{suffix} joined segment ##{segment.id}"
  end

  def new_subjects_by_segment(segment)
    filter_tree ||= FilterTree::Filter.from_type(
      db: db,
      timezone: segment.score.product.timezone,
      profile_id: segment.score_id,
      **segment.config
    )

    db.subjects_in_segment(segment.scope || "user", filter_tree.to_sql)
  end

  def log(message, level = :info)
    Rails.logger.send(level, "#{self.class.name}: #{message}")
  end

  def db
    @db ||= ReportingDB::Connection.new(
      @segment.score.product.reporting_database,
    )
  end
end
