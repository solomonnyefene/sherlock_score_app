module ReportingDBMacros
  def seed_user(id: 1, email: nil, trait_id: 1)
    seed_trait(id: trait_id, name: 'email')
    seed_trait_value(trait_id: trait_id, value: email)
    seed_user_trait_values(user_id: id, trait_id: trait_id)
  end

  def seed_event(id: 1, name: nil)
    seed(table: 'events', columns: %w[id name], values: [id, name])
  end

  def seed_trait(id: 1, name: nil, scope: 'user')
    seed(table: 'traits', columns: %w[id name scope], values: [id, name, scope])
  end

  def seed_score(event_id: 1, name: 'visited site', weight: 1)
    seed_event(id: event_id, name: name)
    seed(
      table: 'event_weights',
      columns: %w[event_id weight],
      values: [event_id, weight]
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

  # Concerning Reporting DB
  def db
    @db ||= ReportingDB::Connection.new(ENV['MOCK_PRODUCT_DATABASE'])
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

  def seed_user_trait_values(user_id: 1, trait_id: 1, first_value_id: 1, last_value_id: 1)
    seed(
      table: 'user_trait_values',
      columns: %w[user_id trait_id first_value_id last_value_id],
      values: [user_id, trait_id, first_value_id, last_value_id]
    )
  end
end
