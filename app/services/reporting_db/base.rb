module ReportingDB
  class Base
    CURRENT_CURRENT_USER_SCORE_TABLES = {
      1 => "current_user_scores_1d",
      7 => "current_user_scores_7d",
      30 => "current_user_scores_30d"
    }.freeze

    def self.query(sql, *conditions)
      connection.prepare(sql).execute(*conditions)
    end

    def self.connection
      $reporting_db
    end

    def self.transaction(&block)
      raise ArgumentError, 'No block was given' unless block_given?

      begin
        execute('START TRANSACTION')
        yield
        execute('COMMIT')
        true
      rescue
        execute('ROLLBACK')
        false
      end
    end

    # Use only for queries that cannot be run as a prepared statement via `.query`
    # e.g.
    # > ReportingDB::Base.query('START TRANSACTION')
    #   Mysql2::Error:
    #     This command is not supported in the prepared statement protocol yet
    def self.execute(unprepared_statement)
      connection.query(unprepared_statement)
    end
  end
end
