# Gets all users in a segment and updates the population tables in the reporting DB.

class ScoreFilterWorker
  include Sidekiq::Worker
  include Sidekiq::Throttled::Worker


  attr_reader :score_id

  def perform(score_id)
    @score_id = score_id

    score.start

    if score.filter
      raise StandardError, "Segment has invalid filter tree." unless filter_tree.valid?

      begin
        connection.execute('START TRANSACTION')

        # Delete relevant `profile_users`
        connection.query(%[
          DELETE FROM profile_users WHERE profile_id = ?
        ].squish, score_id)

        # Insert new users for each segment.
        values = user_ids.map do |id|
          "(#{id}, #{score_id})"
        end


        if !values.empty?
          connection.query(%[
            INSERT INTO profile_users(user_id, profile_id)
            VALUES #{ values.join(",") };
          ].squish)
        end

        connection.execute('COMMIT')
      rescue Exception => e
        connection.execute('ROLLBACK')
        score.error(message: "#{class.name} error: #{e.message}")

        raise
      end
    else
      begin
        connection.execute('START TRANSACTION')

        # Delete relevant `profile_users`
        connection.query(%[
          DELETE FROM profile_users WHERE profile_id = ?
        ].squish, score_id)

        connection.query(%[
          INSERT INTO profile_users(user_id, profile_id)
          SELECT id as user_id, #{score_id} FROM users;
        ].squish)

        connection.execute('COMMIT')
      rescue
        connection.execute('ROLLBACK')
        score.error(message: "#{class.name} error: #{e.message}")

        raise
      end
    end

    connection.query('CALL refresh_score_model(?, ?);', score_id, 0.90)
    connection.close

    SegmentRunnerWorker.perform_async(score.product_id, score.id)
  end

  private

  def user_ids
    @user_ids ||= connection.subjects_in_segment("user", filter_tree.to_sql)
  end

  def filter_tree
    @filter_tree ||= FilterTree::Filter.from_type(
      db: connection,
      timezone: product.timezone,
      **score.filter.to_h.deep_symbolize_keys
    )
  end

  def connection
    @connection ||= ReportingDB::Connection.new(product.reporting_database)
  end

  def db
    @db ||= product.reporting_database
  end

  def product
    @product ||= Product.find_by(id: score.product_id)
  end

  def score
    @score ||= Score.find(score_id)
  end
end
