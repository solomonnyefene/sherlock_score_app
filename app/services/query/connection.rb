# A connection to a MySQL reporting database.
#
# The constructor is explicitly made private to make leaks more difficult.
# Use the .open(database_name, &block) syntax instead.
#
module Query
  class Connection
    READ_TIMEOUT = 1200
    WRITE_TIMEOUT = 1200
    CONNECT_TIMEOUT = 200
    SQL_REPLICA_MATCHERS = [/\A\s*(select|with.+\)\s*select)\s/i].map(&:freeze).freeze
    SQL_PRIMARY_MATCHERS = [/\A\s*select.+for update\Z/i, /select.+lock in share mode\Z/i, /\A\s*select.+(nextval|currval|lastval|get_lock|release_lock|pg_advisory_lock|pg_advisory_unlock)\(/i].map(&:freeze).freeze

    def self.open(database, use_replica: true, &_block)
      raise ArgumentError, "No block was given" unless block_given?
      @use_replica = use_replica
      connection = new(
        database: database,
        debug: Rails.env.development?,
        host: ENV["CLEARDB_HOST"],
        replica_host: ENV["CLEARDB_REPLICA_HOST"],
        pass: ENV["CLEARDB_PASSWORD"],
        port: ENV["CLEARDB_PORT"],
        user: ENV["CLEARDB_USERNAME"],
      )

      begin
        yield connection
      ensure
        connection.close
      end
    end

    private_class_method :new

    def initialize(database:, debug: false, host:, replica_host:, user:, pass:, port: 3306)
      @connection = Mysql2::Client.new(
        connect_timeout: CONNECT_TIMEOUT,
        database: database,
        flags: Mysql2::Client::FOUND_ROWS | Mysql2::Client::MULTI_STATEMENTS,
        host: host,
        password: pass,
        port: port,
        read_timeout: READ_TIMEOUT,
        reconnect: true,
        username: user,
        write_timeout: WRITE_TIMEOUT,
      )
      @replica_connection = Mysql2::Client.new(
        connect_timeout: CONNECT_TIMEOUT,
        database: database,
        flags: Mysql2::Client::FOUND_ROWS | Mysql2::Client::MULTI_STATEMENTS,
        host: ENV["ENABLE_READ_REPLICA"] == "true" && @use_replica == true ? replica_host : host,
        password: pass,
        port: port,
        read_timeout: READ_TIMEOUT,
        reconnect: true,
        username: user,
        write_timeout: WRITE_TIMEOUT,
      )

      @debug = ENV.key?("DEBUGGER_ENABLED") || debug
    end

    def query(sql, *args)
      sql = sql.squish
      use_replica_result = use_replica?(sql)
      current_connection = use_replica_result && ENV["ENABLE_READ_REPLICA"] == "true" ? @replica_connection : @connection
      current_connection.abandon_results!
      start_time = Time.now
      failed = false

      begin
        if args.empty?
          current_connection.query(sql)
        else
          current_connection.prepare(sql).execute(*args)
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
      @replica_connection.close
    end

    def transaction(&_block)
      raise ArgumentError, "No block was given" unless block_given?
      begin
        @connection.query("START TRANSACTION")
        yield self
        @connection.query("COMMIT")
      rescue Mysql2::Error
        try_rollback
        raise
      end
    end

    def use_replica?(sql)
      select_position = sql =~ /SELECT/ix
      return false if (sql =~ /alert_history/i) || (sql =~ /alert_current_subjects/i) || (sql =~ /alert_previous_subjects/i)
      read_query = !select_position.nil? && select_position.to_i <= 3 && (sql =~ /FOR UPDATE/ix).to_i == 0 && !(sql =~ /delete/i)
      return read_query
    end

    def sql_replica_matchers
      return SQL_REPLICA_MATCHERS
    end

    def sql_primary_matchers
      return SQL_PRIMARY_MATCHERS
    end

    def use_primary(sql)
      return true if sql_primary_matchers.any? { |m| sql =~ m }
      return false if sql_replica_matchers.any? { |m| sql =~ m }
    end

    private

      def try_rollback
        @connection.query("ROLLBACK")
      rescue Mysql2::Error => e
        Rails.logger.debug("Failed ROLLBACK: #{e.message}")
      end
  end
end
