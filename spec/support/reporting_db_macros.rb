class TestReportingDBConnection < ReportingDB::Connection
  public_class_method :new
end

class TestQueryConnection < Query::Connection
  public_class_method :new
end

module ReportingDBMacros
  TEST_DATABASE = ENV['MOCK_PRODUCT_DATABASE']

  TRUNCATE_STATEMENT = %w[
    event_weights
    events
    group_blacklist
    group_segment_history
    group_trait_values
    group_traits
    groups
    profile_users
    segment_current_groups
    segment_current_users
    segment_previous_groups
    segment_previous_users
    trait_values
    user_blacklist
    user_calculations
    user_calculations_over_time
    user_event_counts_all_time
    user_event_counts_by_day
    user_groups
    user_segment_history
    user_trait_values
    user_traits
    users
  ].map { |t| "TRUNCATE TABLE #{t}" }.join('; ').freeze

  def self.setup
    @db = nil
    @used_db = false
  end

  def self.db
    @used_db = true
    @db ||= begin
      ReportingDB.create(TEST_DATABASE, recreate: true)
      connection = TestQueryConnection.new(
        host: ENV['CLEARDB_HOST'],
        user: ENV['CLEARDB_USERNAME'],
        pass: ENV['CLEARDB_PASSWORD'],
        database: TEST_DATABASE
      )
      TestReportingDBConnection.new(connection, 'UTC')
    end
  end

  def self.tear_down
    @db&.close
  end

  def self.run(&_block)
    @used_db = false
    yield
    @db.query(TRUNCATE_STATEMENT) if @used_db
  end

  def db
    ReportingDBMacros.db
  end

  def fixtures
    @fixtures ||= Fixtures::Factory.new(db)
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
