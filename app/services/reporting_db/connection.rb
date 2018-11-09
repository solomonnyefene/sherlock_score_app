module ReportingDB
  class Connection
    attr_reader :db, :connection

    include AccountQueries
    include ActiveUserQueries
    include ActiveUsersQueries
    include EventsQueries
    include ParticleQueries
    include ScoresQueries
    include SegmentsQueries
    include Writes
    include GroupQueries
    include IntegrationWorkerQueries

    def initialize(database, timezone, opts = {})
      @connection = Mysql2::Client.new(
        host: ENV['CLEARDB_HOST'],
        username: ENV['CLEARDB_USERNAME'],
        password: ENV['CLEARDB_PASSWORD'],
        database: database || ENV['MOCK_PRODUCT_DATABASE'],
        reconnect: true,
        write_timeout: ENV['CLEARDB_WRITE_TIMEOUT'] || 30,
        read_timeout: ENV['CLEARDB_READ_TIMEOUT'] || 30,
        connect_timeout: 30,
        flags: Mysql2::Client::FOUND_ROWS | Mysql2::Client::MULTI_STATEMENTS
      )

      @timezone = ActiveSupport::TimeZone.new(timezone)
    end

    def query(sql, *conditions)
      connection.abandon_results!
      start = Time.now
      results = connection.prepare(sql).execute(*conditions)
      elapsed = Time.now - start
      Rails.logger.debug("Reporting query: #{sql} #{conditions} finished in #{elapsed} seconds") if Rails.env.development?
      results
    end

    def escape(val)
      connection.escape(val.to_s)
    end

    def close
      connection.close
    end

    def transaction(&_block)
      raise ArgumentError, 'No block was given' unless block_given?

      begin
        execute('START TRANSACTION')
        yield
        execute('COMMIT')
        true
      rescue Mysql2::Error
        execute('ROLLBACK')
        false
      end
    end

    def today
      # This value represents the number of days since epoch (1970-01-01), in the user's timezone. When
      # used in a query with user_event_{counts,score}_by_day.days_since_epoch, it can be used to select
      # counts/scores today (and "days_since_epoch = #{today} - 1" would select yesterday's, etc)
      #
      # To calculate the number of days since epoch:
      # 1. take the current timestamp in the user's timezone, e.g. 2018-11-09T07:00:00+10:00
      # 2. strip the timezone *without* shifting the timestamp => 2018-11-09T07:00:00Z
      # 3. calculate number of days since epoch (1970/1/1) by dividing by the # of seconds in one day,
      #    and use integer (floor) division to ignore the time component => 17844
      @today ||= Time.utc(*@timezone.now.to_a).to_i / 86_400
    end

    # Use only for queries that cannot be run as a prepared statement via `.query`
    # e.g.
    # > ReportingDB::Connection.new(db).query('START TRANSACTION')
    #   Mysql2::Error:
    #     This command is not supported in the prepared statement protocol yet
    def execute(unprepared_statement, options = {})
      connection.query(unprepared_statement, options)
    end
  end
end
