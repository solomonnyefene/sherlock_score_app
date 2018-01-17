module ReportingDB
  class Base
    def self.query(sql, *conditions)
      connection.prepare(sql).execute(*conditions)
    end

    def self.connection
      $reporting_db
    end
  end
end
