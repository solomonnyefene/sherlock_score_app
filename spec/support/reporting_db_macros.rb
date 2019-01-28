class TestReportingDBConnection < ReportingDB::Connection
  public_class_method :new
end

class TestConnection < Query::Connection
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
    @connection = nil
    @used_connection = false
  end

  def self.connection
    @used_connection = true
    @connection ||= begin

      # FIXME: move this
      ReportingDB.create(TEST_DATABASE, recreate: true)

      TestConnection.new(
        host: ENV['CLEARDB_HOST'],
        user: ENV['CLEARDB_USERNAME'],
        pass: ENV['CLEARDB_PASSWORD'],
        database: TEST_DATABASE
      )
    end
  end

  def self.tear_down
    @connection&.close
  end

  def self.run(&_block)
    @used_connection = false
    yield
    @connection.query(TRUNCATE_STATEMENT) if @used_connection
  end

  def db
    @db ||= TestReportingDBConnection.new(ReportingDBMacros.connection, 'UTC')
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
