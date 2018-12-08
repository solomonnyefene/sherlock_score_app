class RefreshWorker
  include Sidekiq::Worker

  SCOPES = %w(user group).freeze

  def perform(score_id)
    @score_id = score_id

    score.start

    event_ids_with_weights = score.event_weights.map do |pair|
      {
        id: db.id_for_event(pair[:filter][:event]),
        weight: pair[:weight]
      }
    end

    db.execute('START TRANSACTION')
    perform_filter_work

    db.refresh!(score.id, event_weights: event_ids_with_weights)

    perform_segment_runner
    db.execute('COMMIT')
  rescue Mysql2::Error => e
    begin
      db.execute('ROLLBACK')
    rescue Mysql2::Error => e
      log("failed to rollback transaction: #{e.message}", :error)
    end

    message = "#{self.class.name}: #{e.message}"

    score.error(message: message)
    log(message, :error)

  ensure
    db&.close
  end

  private

  def log(message, level = :info)
    logger.send(level, "#{self.class.name}: #{message}")
  end

  def db
    product = score.product
    @db ||= ReportingDB::Connection.new(
      product.reporting_database,
      product.timezone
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
      scope: 'user',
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
    if score.filter.present?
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

    SCOPES.each do |subject|
      # delete previous users
      db.query(%[
        DELETE FROM segment_previous_#{subject}s
        WHERE profile_id = ?
      ].squish, score.id)

      # swap current users to previous users
      db.query(%[
        INSERT INTO segment_previous_#{subject}s
        (segment_id, #{subject}_id, profile_id)
          SELECT segment_id, #{subject}_id, profile_id
          FROM segment_current_#{subject}s
          WHERE profile_id = ?
      ].squish, score.id)

      # delete current users
      db.query(%[
        DELETE FROM segment_current_#{subject}s
        WHERE profile_id = ?
      ].squish, score.id)
    end

    segments.each do |segment|
      segment.start
      subject = segment.scope == 'account' ? 'group' : 'user'

      db.query(%[
        INSERT IGNORE INTO segment_current_#{subject}s
        (segment_id, #{subject}_id, profile_id)
          SELECT #{segment.id}, #{subject}_id, #{score.id}
          FROM (#{segment_filter_tree(segment).to_sql}) subjects
      ].squish)

      # TODO: anyway to handle segment error?

      segment.complete
    end

    IntegrationRunnerWorker.perform_async(score.id)

    score.complete
  end
end
