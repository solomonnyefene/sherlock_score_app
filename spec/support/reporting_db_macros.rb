class TestConnection < ReportingDB::Connection
  public_class_method :new
end

module ReportingDBMacros
  TEST_DATABASE = ENV['MOCK_PRODUCT_DATABASE']

  TABLES_TO_TRUNCATE = %w(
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
    user_event_counts_by_month
    user_event_counts_by_week
    user_event_counts_by_year
    user_groups
    user_segment_history
    user_trait_values
    user_traits
    users
  )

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
    TABLES_TO_TRUNCATE.each do |table_name|
      @db.query("TRUNCATE TABLE #{table_name}")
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
