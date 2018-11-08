module ReportingDBMacros
  def seed_user(id: 1)
    seed(
      table: 'users',
      columns: %w[id created_at],
      values: [1, 1541000000]
    )
  end

  def seed_user_trait(trait_id: 1, trait_value: nil, trait_name: nil, user_id: 1)
    seed_trait(id: trait_id, name: trait_name)
    seed_trait_value(trait_id: trait_id, value: trait_value)
    seed_user_trait_values(user_id: user_id, trait_id: trait_id)
  end

  def seed_user_event(user_id: 1, event_id: 1, event_name: nil)
    seed_score(event_id: event_id, name: event_name)
    seed(
      table: 'profile_users',
      columns: %w[user_id profile_id],
      values: [user_id, 1]
    )
    seed(
      table: 'user_event_counts',
      columns: %w[user_id event_id days_ago count],
      values: [user_id, event_id, 0, 1]
    )
  end

  def seed_event(id: 1, name: nil)
    db.query(%[
      DELETE FROM events WHERE id = ?
    ].squish, id)
    seed(table: 'events', columns: %w[id name], values: [id, name])
  end

  def seed_trait(id: 1, name: nil, scope: 'user')
    seed(table: 'traits', columns: %w[id name scope], values: [id, name, scope])
  end

  def seed_score(event_id: 1, name: 'visited site', weight: 1, profile_id: 1)
    seed_event(id: event_id, name: name)
    seed(
      table: 'event_weights',
      columns: %w[event_id weight profile_id],
      values: [event_id, weight, profile_id]
    )
  end

  def db
    @db ||= ReportingDB::Connection.new(ENV['MOCK_PRODUCT_DATABASE'])
  end

  def close!
    db.close
  end

  def truncate!
    db.query('SHOW TABLES').each do |result|
      begin
        table_name = result["Tables_in_#{ENV['MOCK_PRODUCT_DATABASE']}"]
        db.query("TRUNCATE TABLE #{table_name}")
      rescue Mysql2::Error => e
        next if e.message.include?("doesn't exist")
        raise
      end
    end
  end

  private

  def seed(table: nil, columns: [], values: [])
    db.query(%[
      INSERT INTO #{table}
      (#{columns.join(', ')})
      VALUES (#{columns.map { '?' }.join(', ')})
    ].squish, *values)
  end

  def seed_trait_value(id: 1, trait_id: 1, value: nil)
    seed(
      table: 'trait_values',
      columns: %w[id trait_id value],
      values: [id, trait_id, value]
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
