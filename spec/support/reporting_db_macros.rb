class TestConnection < ReportingDB::Connection
  public_class_method :new
end

module ReportingDBMacros
  TEST_DATABASE = ENV['MOCK_PRODUCT_DATABASE']

  def self.setup
    @db = nil
    @used_db = false
  end

  def self.get_db
    @used_db = true
    @db ||= begin
      ReportingDB.create(TEST_DATABASE, recreate: true)
      TestConnection.new(TEST_DATABASE, 'UTC')
    end
  end

  def self.tear_down
    @db&.close
  end

  def self.run(&_block)
    @used_db = false
    yield
    truncate if @used_db
  end

  def self.truncate
    @db.query('SHOW TABLES').each do |result|
      begin
        table_name = result["Tables_in_#{TEST_DATABASE}"]
        @db.query("TRUNCATE TABLE #{table_name}")
      rescue Mysql2::Error => e
        next if e.message.include?("doesn't exist")
        raise
      end
    end
  end

  def db
    ReportingDBMacros.get_db
  end

  def fixtures
    @fixtures ||= ReportingDB::Fixtures::Factory.new(db)
  end
end

RSpec.configure do |config|
  config.include ReportingDBMacros

  config.before(:suite) do
    ReportingDBMacros.setup
  end

  config.after(:suite) do
    ReportingDBMacros.tear_down
  end

  config.around(:each) do |example|
    ReportingDBMacros.run do
      example.run
    end
  end
end
