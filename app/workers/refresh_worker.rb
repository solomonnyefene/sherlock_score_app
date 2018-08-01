# Gets all users in a segment and updates the population tables in the reporting DB.

class RefreshWorker
  include Sidekiq::Worker
  include Sidekiq::Throttled::Worker

  def perform(score_id)
    @score_id = score_id

    score.start

    db.refresh!(score.id, event_weights: score.event_weights_for_reporting_db)

    # TODO: Remove once profile_users isn't needed
    perform_filter_work
    db.close

    SegmentRunnerWorker.perform_async(score.product_id, score.id)
  rescue Mysql2::Error => e
    message = "#{self.class.name}: #{e.message}"

    score.error(message: message)
    Rails.logger.error(message)
  end

  private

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
      db: connection,
      timezone: product.timezone,
      **score.filter.to_h.deep_symbolize_keys
    )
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
end
