class SingleSegmentWorker
  include Sidekiq::Worker
  include Sidekiq::Throttled::Worker

  attr_reader :segment

  def perform(id)
    @segment = Segment.find_by(id: id)
    return unless @segment

    @segment.start

    db.execute('START TRANSACTION')
    perform_segment_runner
    db.execute('COMMIT')

    @segment.complete
  rescue Mysql2::Error => e
    begin
      db.execute('ROLLBACK')
    rescue Mysql2::Error => e
      Rails.logger.error("failed to rollback transaction: #{e.message}")
    end

    message = "#{self.class.name}: #{e.message}"

    @segment.error(message: message)
    Rails.logger.error(message)
  ensure
    db.close
  end

  private

  def perform_segment_runner
    subject = @segment.scope == 'account' ? 'group' : 'user'

    # delete previous users
    db.query(%[
      DELETE FROM segment_previous_#{subject}s
      WHERE profile_id = ?
      AND segment_id = ?
    ].squish, @segment.score_id, @segment.id)

    # swap current users to previous users
    db.query(%[
      INSERT INTO segment_previous_#{subject}s
      (segment_id, #{subject}_id, profile_id)
        SELECT segment_id, #{subject}_id, profile_id
        FROM segment_current_#{subject}s
        WHERE profile_id = ?
        AND segment_id = ?;
    ].squish, @segment.score_id, @segment.id)

    # delete current users (already swapped to previous)
    db.query(%[
      DELETE FROM segment_current_#{subject}s
      WHERE profile_id = ?
      AND segment_id = ?;
    ].squish, @segment.score_id, @segment.id)

    # insert new users for segment
    subjects = new_subjects_by_segment(@segment).compact

    return if subjects.empty?

    values = subjects.map do |subject_id|
      "(#{@segment.id}, #{subject_id}, #{@segment.score_id})"
    end

    db.query(%[
      INSERT IGNORE INTO segment_current_#{subject}s (segment_id, #{subject}_id, profile_id)
      VALUES #{values.join(',')};
    ].squish)
  end

  def new_subjects_by_segment(segment)
    filter_tree ||= FilterTree::Filter.from_type(
      **segment.config,
      db: db,
      timezone: segment.score.product.timezone,
      profile_id: segment.score_id,
      scope: segment.scope
    )

    db.subjects_in_segment(segment.scope, filter_tree.to_sql)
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
