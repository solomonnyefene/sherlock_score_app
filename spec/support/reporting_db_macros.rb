module ReportingDBMacros
  TEST_DATABASE = ENV['MOCK_PRODUCT_DATABASE']

  def fixtures
    @fixtures ||= ReportingDB::Fixtures::Factory.new(db)
  end

  def db
    @@db ||= begin
      ReportingDB.create(TEST_DATABASE, recreate: true)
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

RSpec.configure do |config|
  config.include ReportingDBMacros
end
