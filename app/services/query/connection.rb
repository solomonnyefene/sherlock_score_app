# A connection to a MySQL reporting database.
#
# The constructor is explicitly made private to make leaks more difficult.
# Use the .open(database_name, &block) syntax instead.
#
module Query
  class Connection
    READ_TIMEOUT = 120
    WRITE_TIMEOUT = 120
    CONNECT_TIMEOUT = 20

    def self.open(database, &_block)
      raise ArgumentError, 'No block was given' unless block_given?

      connection = new(
        database: database,
        debug: Rails.env.development?,
        host: ENV['CLEARDB_HOST'],
        pass: ENV['CLEARDB_PASSWORD'],
        user: ENV['CLEARDB_USERNAME']
      )

      begin
        yield connection
      ensure
        connection.close
      end
    end

    private_class_method :new

    def initialize(host:, user:, pass:, database:, debug: false)
      @connection = Mysql2::Client.new(
        connect_timeout: CONNECT_TIMEOUT,
        database: database,
        flags: Mysql2::Client::FOUND_ROWS | Mysql2::Client::MULTI_STATEMENTS,
        host: host,
        password: pass,
        read_timeout: READ_TIMEOUT,
        reconnect: true,
        sslca: 'config/amazon-rds-ca-cert.pem',
        sslverify: true,
        username: user,
        write_timeout: WRITE_TIMEOUT
      )

      @debug = ENV.key?('DEBUGGER_ENABLED') || debug
    end

    def query(sql, *args)
      @connection.abandon_results!

      sql = sql.squish # so the query is easier to debug in slow query log, etc.

      start_time = Time.now
      failed = false

      begin
        if args.empty?
          @connection.query(sql)
        else
          @connection.prepare(sql).execute(*args)
        end
      rescue Mysql2::Error
        failed = true
        raise
      ensure
        Debugger.new(sql, args, start_time, failed).print_summary if @debug
      end
    end

    def close
      @connection.close
    end

    def transaction(&_block)
      raise ArgumentError, 'No block was given' unless block_given?

      begin
        @connection.query('START TRANSACTION')
        yield self
        @connection.query('COMMIT')
      rescue Mysql2::Error
        try_rollback
        raise
      end
    end

    private

    def try_rollback
      @connection.query('ROLLBACK')
    rescue Mysql2::Error => e
      Rails.logger.debug("Failed ROLLBACK: #{e.message}")
    end
  end
end
