# The following variables are available for use in tests:
#
# - connection: a Query::Connection instance
# - factory: a Query::Factory instance
# - fixtures: a Fixtures::Factory instance
#
# The following macros are used to setup the connection and ensure
# that a) reporting tables exist before running the tests, and b)
# the tables are truncated if (and only if) they're used
#
module QueryMacros
  TEST_DATABASE = ENV['MOCK_PRODUCT_DATABASE']

  TRUNCATE_STATEMENT = %w[
    alert_history
    alert_current_subjects
    alert_previous_subjects
    event_weights
    events
    group_blacklist
    group_calculations
    group_calculations_over_time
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
      connection = TestConnection.new(
        host: ENV['CLEARDB_HOST'],
        user: ENV['CLEARDB_USERNAME'],
        pass: ENV['CLEARDB_PASSWORD'],
        database: nil
      )

      ::Query::Debugger.disable do
        connection.query("DROP DATABASE IF EXISTS #{TEST_DATABASE}")

        ReportingDatabaseFactory.create(TEST_DATABASE)

        connection.query("USE #{TEST_DATABASE}")
      end

      connection
    end
  end

  def self.tear_down
    @connection&.close
  end

  def self.run(&_block)
    @used_connection = false

    yield

    if @used_connection
      ::Query::Debugger.disable do
        @connection.query(TRUNCATE_STATEMENT)
      end
    end
  end

  def connection
    QueryMacros.connection
  end

  def fixtures
    @fixtures ||= Fixtures::Factory.new(connection, 'UTC')
  end

  def factory
    @factory ||= ::Query::Factory.new(connection, timezone: 'UTC')
  end

  private

  # The connection's constructor is private to avoid leaks – application
  # code is forced to use the .open(&block) helper which closes the connection
  # automatically. We bypass the restriction here using a subclass to allow
  # instantiation of the class for the duration of the test suite. The connection
  # is closed in an after() hook
  class TestConnection < ::Query::Connection
    public_class_method :new
  end
end

RSpec.configure do |config|
  config.include QueryMacros

  config.before(:suite) do
    QueryMacros.setup
  end

  config.after(:suite) do
    QueryMacros.tear_down
  end

  config.around(:each) do |example|
    QueryMacros.run do
      example.run
    end
  end
end
