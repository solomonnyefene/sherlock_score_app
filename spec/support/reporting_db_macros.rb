module ReportingDBMacros
  TEST_DATABASE = ENV['MOCK_PRODUCT_DATABASE']

  def seed_active_user(id: 1, email_id: 1, email: 'alice@example.com', profile_id:, event_id:)
    seed_user(id: id, tracking_id: email)
    begin
      seed_user_trait(
        user_id: id,
        trait_id: email_id,
        trait_value: email,
        trait_name: 'email'
      )
    rescue Exception => e
      p e.message
    end
    seed(
      table: 'profile_users',
      columns: %w[user_id profile_id],
      values: [id, profile_id]
    )

    today = Time.now.to_i / 86_400
    seed(
      table: 'user_event_counts_by_day',
      columns: %w[user_id event_id days_since_epoch count],
      values: [id, event_id, today - 1, 1]
    )
  end

  def seed_event(id: 1, name: nil)
    db.query(%[
      DELETE FROM events WHERE id = ?
    ].squish, id)
    seed(table: 'events', columns: %w[id name], values: [id, name])
  end

  def seed_trait(id: 1, name: nil, scope: 'user')
    if scope == 'user'
      seed(
        table: 'user_traits',
        columns: %w[id name],
        values: [id, name]
      )
    else
      seed(
        table: 'group_traits',
        columns: %w[id name],
        values: [id, name]
      )
    end
  end

  def seed_score(event_id: 1, name: 'visited site', weight: 1, profile_id: 1)
    seed_event(id: event_id, name: name)
    seed(
      table: 'event_weights',
      columns: %w[event_id weight profile_id],
      values: [event_id, weight, profile_id]
    )
    seed(
      table: 'score_parameters',
      columns: %w[profile_id duration lambda],
      values: [profile_id, 1, 0.1]
    )
  end

  def fixtures
    @fixtures ||= ReportingDB::Fixtures::Factory.new(db)
  end

  def db
    @@db ||= begin
               ReportingDB::Connection.new(TEST_DATABASE, 'UTC')
             rescue
               ReportingDB.load_schema_for(TEST_DATABASE)
               ReportingDB::Connection.new(TEST_DATABASE, 'UTC')
             end
  end

  def close!
    db.close
  end

  def truncate!
    db.query('SHOW TABLES').each do |result|
      begin
        table_name = result["Tables_in_#{TEST_DATABASE}"]
        db.query("TRUNCATE TABLE #{table_name}")
      rescue Mysql2::Error => e
        next if e.message.include?("doesn't exist")
        raise
      end
    end
  end

  private

  def seed_user(id: 1, tracking_id: '1541000000')
    seed(
      table: 'users',
      columns: %w[id tracking_id],
      values: [id, tracking_id]
    )
  end

  def seed_user_trait(trait_id: 1, trait_value: nil, trait_name: nil, user_id: 1)
    seed_trait(id: trait_id, name: trait_name, scope: 'user')
    seed_trait_value(trait_id: trait_id, value: trait_value)
    seed_user_trait_values(user_id: user_id, trait_id: trait_id, last_value_id: trait_id)
  end

  def seed(table: nil, columns: [], values: [])
    db.query(%[
      INSERT INTO #{table}
      (#{columns.join(', ')})
      VALUES (#{columns.map { '?' }.join(', ')})
    ].squish, *values)
  end

  def seed_trait_value(trait_id: 1, value: nil)
    seed(
      table: 'trait_values',
      columns: %w[id value],
      values: [trait_id, value]
    )
  end

  def seed_user_trait_values(user_id: 1, trait_id: 1, last_value_id: 1)
    seed(
      table: 'user_trait_values',
      columns: %w[user_id trait_id last_value_id],
      values: [user_id, trait_id, last_value_id]
    )
  end
end
