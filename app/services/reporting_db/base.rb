module ReportingDB
  class Base
    CURRENT_USER_SCORE_TABLES = {
      1 => 'current_user_scores_1d',
      7 => 'current_user_scores_7d',
      30 => 'current_user_scores_30d'
    }.freeze

    def self.query(sql, *conditions)
      connection.prepare(sql).execute(*conditions)
    end

    def self.escape(val)
      connection.escape(val.to_s)
    end

    def self.database_for(product)
      ENV['MOCK_PRODUCT_DATABASE'] || product.reporting_database
    end

    def self.connection
      @@connection
    end

    def self.open
      @@connection = Mysql2::Client.new(
        host: ENV['CLEARDB_HOST'],
        username: ENV['CLEARDB_USERNAME'],
        password: ENV['CLEARDB_PASSWORD'],
        database: ENV['CLEARDB_DATABASE'],
        reconnect: true,
        read_timeout: 10,
        connect_timeout: 10,
        flags: Mysql2::Client::FOUND_ROWS | Mysql2::Client::MULTI_STATEMENTS
      )
    end

    def self.close
      connection.close
    end

    def self.transaction(&_block)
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
    # > ReportingDB::Base.query('START TRANSACTION')
    #   Mysql2::Error:
    #     This command is not supported in the prepared statement protocol yet
    def self.execute(unprepared_statement, options = {})
      connection.query(unprepared_statement, options)
    end
  end
end
