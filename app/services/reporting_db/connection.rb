require 'colorize'

module ReportingDB
  class Connection
    include AccountQueries
    include ActiveUserQueries
    include ActiveUsersQueries
    include EventsQueries
    include ParticleQueries
    include ScoresQueries
    include SegmentsQueries
    include SlackbotQueries
    include TraitQueries
    include Writes
    include GroupQueries
    include IntegrationWorkerQueries
    include UserQueries
    include UtilQueries

    def self.for_product(product, &_block)
      for_config(database: product.reporting_database, timezone: product.timezone, &_block)
    end

    def self.raw(&_block)
      for_config(database: nil, timezone: nil, &_block)
    end

    def self.for_config(database:, timezone:, &_block)
      raise ArgumentError, 'No block was given' unless block_given?

      db = new(database, timezone)
      begin
        yield db
      ensure
        db.close
      end
    end

    private_class_method :for_config

    # FIXME: uncomment this once all code uses the following high-level static helpers
    # private_class_method :new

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

    def query(sql, *args)
      @connection.abandon_results!

      sql.squish! # so the query is easier to debug in slow query log, etc.

      start = Time.now

      results = if args.empty?
                  @connection.query(sql)
                else
                  @connection.prepare(sql).execute(*args)
                end

      debug_query(sql, args, start) if Rails.env.development?

      results
    end

    def escape(val)
      @connection.escape(val.to_s)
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

    def debug_query(sql, args, start)
      elapsed = Time.now - start

      # interpolate args so that the query can be copy/pasted into the MySQL console
      while !args.empty?
        arg = args.shift
        replacement = if arg.is_a?(Integer) || arg.is_a?(Float) || arg =~ /^[0-9]+(\.[0-9]+)?$/
          arg.to_s
        else
          "\"#{escape(arg)}\""
        end
        sql.sub!('?', replacement)
      end

      # give a visual indication of how terrible the query was
      color, background = if elapsed < 0.1
                            [:green, :default]
                          elsif elapsed < 1.0
                            [:red, :default]
                          else
                            [:white, :red]
                          end

      elapsed_str = "#{elapsed.round(3)}s".rjust(6).colorize(color: color, background: background)

      Rails.logger.debug("[#{elapsed_str}] #{sql.yellow}")
    end
  end
end
