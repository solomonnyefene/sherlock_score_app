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
    include SlackbotQueries
    include Writes
    include GroupQueries
    include IntegrationWorkerQueries
    include UserQueries

    def initialize(database, timezone)
      @connection = Mysql2::Client.new(
        host: ENV['CLEARDB_HOST'],
        username: ENV['CLEARDB_USERNAME'],
        password: ENV['CLEARDB_PASSWORD'],
        database: database,
        reconnect: true,
        write_timeout: ENV['CLEARDB_WRITE_TIMEOUT'] || 30,
        read_timeout: ENV['CLEARDB_READ_TIMEOUT'] || 30,
        connect_timeout: 30,
        flags: Mysql2::Client::FOUND_ROWS | Mysql2::Client::MULTI_STATEMENTS
      )

      @timezone = timezone
    end

    def query(sql, *conditions)
      connection.abandon_results!
      start = Time.now
      Rails.logger.debug("Preparing query #{sql} #{conditions}") if Rails.env.development?
      results = connection.prepare(sql).execute(*conditions)
      elapsed = Time.now - start
      Rails.logger.debug("Finished query #{sql} #{conditions} in #{elapsed} seconds") if Rails.env.development?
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
        yield self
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
