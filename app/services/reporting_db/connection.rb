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

    def initialize(database, opts = {})
      opts[:read_timeout] ||= ENV['CLEARDB_READ_TIMEOUT'].to_i
      opts[:write_timeout] ||= ENV['CLEARDB_WRITE_TIMEOUT'].to_i

      @connection = Mysql2::Client.new(
        host: ENV['CLEARDB_HOST'],
        username: ENV['CLEARDB_USERNAME'],
        password: ENV['CLEARDB_PASSWORD'],
        database: database || ENV['MOCK_PRODUCT_DATABASE'],
        reconnect: true,
        write_timeout: 90 || opts[:write_timeout].to_i,
        read_timeout: 30 || opts[:read_timeout].to_i,
        connect_timeout: 30,
        flags: Mysql2::Client::FOUND_ROWS | Mysql2::Client::MULTI_STATEMENTS
      )
    end

    def query(sql, *conditions)
      connection.abandon_results!
      start = Time.now
      results = connection.prepare(sql).execute(*conditions)
      elapsed = Time.now - start
      Rails.logger.debug("Reporting query: #{sql} #{conditions} got results in #{elapsed} seconds") if Rails.env.development?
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
