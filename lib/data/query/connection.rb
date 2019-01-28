require 'colorize'

module Query
  class Connection
    READ_TIMEOUT = 120
    WRITE_TIMEOUT = 120
    CONNECT_TIMEOUT = 20

    def self.open(database, &_block)
      raise ArgumentError, 'No block was given' unless block_given?

      connection = new(
        host: ENV['CLEARDB_HOST'],
        user: ENV['CLEARDB_USERNAME'],
        pass: ENV['CLEARDB_PASSWORD'],
        database: database
      )

      begin
        yield connection
      ensure
        connection.close
      end
    end

    private_class_method :new

    def initialize(host:, user:, pass:, database:)
      @connection = Mysql2::Client.new(
        host: host,
        username: user,
        password: pass,
        database: database,
        reconnect: true,
        write_timeout: WRITE_TIMEOUT,
        read_timeout: READ_TIMEOUT,
        connect_timeout: CONNECT_TIMEOUT,
        flags: Mysql2::Client::FOUND_ROWS | Mysql2::Client::MULTI_STATEMENTS
      )
    end

    def query(sql, *args)
      @connection.abandon_results!

      sql = sql.squish # so the query is easier to debug in slow query log, etc.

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
      sql = interpolate_args(sql, args)

      # give a visual indication of how terrible the query was
      color, background = if elapsed < 0.1
                            %i[green default]
                          elsif elapsed < 1.0
                            %i[red default]
                          else
                            %i[white red]
                          end

      elapsed_str = "#{elapsed.round(3)}s".rjust(6).colorize(color: color, background: background)

      Rails.logger.debug("[#{elapsed_str}] #{sql.yellow}")
    end

    def interpolate_args(sql, args)
      until args.empty?
        arg = args.shift
        replacement = if arg.is_a?(Integer) || arg.is_a?(Float) || arg =~ /^[0-9]+(\.[0-9]+)?$/
                        arg.to_s
                      else
                        "\"#{escape(arg)}\""
                      end
        sql.sub!('?', replacement)
      end
      sql
    end
  end
end
