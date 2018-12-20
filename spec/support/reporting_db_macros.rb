module ReportingDBMacros
  TEST_DATABASE = ENV['MOCK_PRODUCT_DATABASE']

  def seed_event(id: 1, name: nil)
    db.query(%[
      DELETE FROM events WHERE id = ?
    ].squish, id)
    seed(table: 'events', columns: %w[id name], values: [id, name])
  end

  def seed(table: nil, columns: [], values: [])
    db.query(%[
      INSERT INTO #{table}
      (#{columns.join(', ')})
      VALUES (#{columns.map { '?' }.join(', ')})
    ].squish, *values)
  end

  def fixtures
    @fixtures ||= ReportingDB::Fixtures::Factory.new(db)
  end

  def db
    @@db ||= begin
      ReportingDB.load_schema_for(TEST_DATABASE, recreate: true)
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
end
