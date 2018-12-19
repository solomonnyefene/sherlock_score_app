module ReportingDB
  def self.load_schema_for(database, recreate: false)
    connection = ReportingDB::Connection.new(nil, nil)
    begin
      connection.query("DROP DATABASE IF EXISTS #{database}") if recreate
      connection.query("CREATE DATABASE #{database}")
    ensure
      connection.close
    end

    connection = ReportingDB::Connection.new(database, nil)
    begin
      connection.transaction do |db|
        schema.split("\n\n").each do |command|
          db.query(command.squish)
        end
      end
    ensure
      connection.close
    end

    true
  rescue Mysql2::Error => e
    Rails.logger.error([
      'msg="Could not load schema for reporting database."',
      "km_key=#{km_key}",
      "error='#{e.message}'",
    ].join(' '))

    false
  end

  def self.path_to_schema
    File.join(Rails.root, 'reporting_db', 'structure.sql')
  end

  def self.schema
    File.open(path_to_schema, 'r', &:read)
  end
end
