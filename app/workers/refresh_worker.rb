class RefreshWorker
  include Sidekiq::Worker
  include Sidekiq::Throttled::Worker

  def perform(score_id)
    @score_id = score_id

    score.start

    db.execute('START TRANSACTION')
    perform_filter_work
    db.execute('COMMIT')

    db.refresh!(score.id, event_weights: score.event_weights_for_reporting_db)

    db.execute('START TRANSACTION')
    perform_segment_runner
    db.execute('COMMIT')
  rescue Mysql2::Error => e
    begin
      db.execute('ROLLBACK')
    rescue Mysql2::Error => e
      Rails.logger.error("failed to rollback transaction: #{e.message}")
    end

    message = "#{self.class.name}: #{e.message}"

    score.error(message: message)
    Rails.logger.error(message)

  ensure
    db.close
  end

  private

  def log(message, level = :info)
    Rails.logger.send(level, "#{self.class.name}: #{message}")
  end

  def db
    @db ||= ReportingDB::Connection.new(
      score.product.reporting_database,
      read_timeout: 720,
      write_timeout: 720
    )
  end

  def score
    @score ||= Score.find(@score_id)
  end

  def product
    @product ||= score.product
  end

  def filter_tree
    @filter_tree ||= FilterTree::Filter.from_type(
      db: db,
      timezone: product.timezone,
      profile_id: score.id,
      **score.filter.to_h.deep_symbolize_keys
    )
  end

  def segments
    @segments ||= @score.segments
  end

  def segment_filter_tree(segment)
    FilterTree::Filter.from_type(
      **segment.config,
      db: db,
      timezone: product.timezone,
      profile_id: segment.score_id,
      scope: segment.scope
    )
  end

  def perform_filter_work
    if score.filter
      raise StandardError, "Segment has invalid filter tree." unless filter_tree.valid?

      # Delete relevant `profile_users`
      db.query(%[
        DELETE FROM profile_users WHERE profile_id = ?
      ].squish, score.id)

      db.query(%[
        INSERT IGNORE INTO profile_users (user_id, profile_id)
        SELECT user_id, #{score.id} FROM (#{filter_tree.to_sql}) subjects
      ].squish)
    else
      # Delete relevant `profile_users`
      db.query(%[
        DELETE FROM profile_users WHERE profile_id = ?
      ].squish, score.id)

      db.query(%[
        INSERT INTO profile_users(user_id, profile_id)
        SELECT id as user_id, #{score.id} FROM users
      ].squish)
    end
  end

  def perform_segment_runner
    @product_id = product.id

    segments.each do |segment|
      segment.start
      subject = segment.scope == 'account' ? 'group' : 'user'

      # delete previous users
      db.query(%[
        DELETE FROM segment_previous_#{subject}s
        WHERE profile_id = ?
        AND segment_id = ?
      ].squish, score.id, segment.id)

      # swap current users to previous users
      db.query(%[
        INSERT INTO segment_previous_#{subject}s
        (segment_id, #{subject}_id, profile_id)
          SELECT segment_id, #{subject}_id, profile_id
          FROM segment_current_#{subject}s
          WHERE profile_id = ?
          AND segment_id = ?
      ].squish, score.id, segment.id)

      # delete current users (already swapped to previous)
      db.query(%[
        DELETE FROM segment_current_#{subject}s
        WHERE profile_id = ?
        AND segment_id = ?
      ].squish, score.id, segment.id)

      db.query(%[
        INSERT IGNORE INTO segment_current_#{subject}s
        (segment_id, #{subject}_id, profile_id)
          SELECT #{segment.id}, #{subject}_id, #{score.id}
          FROM (#{segment_filter_tree(segment).to_sql}) subjects
      ].squish)

      # TODO: anyway to handle segment error?

      segment.complete
    end

    IntegrationRunnerWorker.perform_async(product.id, score.id)

    score.complete
  end
end
