module ReportingDB
  def self.load_schema_for(database, timezone, recreate: false)
    ReportingDB::Connection.for_config(nil, nil) do |connection|
      connection.query("DROP DATABASE IF EXISTS #{database}") if recreate
      connection.query("CREATE DATABASE #{database}")
    end

    ReportingDB::Connection.for_config(database, timezone) do |connection|
      connection.transaction do |db|
        schema.split("\n\n").each do |command|
          db.query(command)
        end
      end

      connection.query(%[
        INSERT INTO config (timezone, lowercase_identifiers)
        VALUES (?, 1)
      ], timezone)
    end
  rescue Mysql2::Error => e
    Rails.logger.error([
      'msg="Could not load schema for reporting database."',
      "km_key=#{km_key}",
      "error='#{e.message}'",
    ].join(' '))

    raise
  end

  def self.path_to_schema
    File.join(Rails.root, 'database', 'structure.sql')
  end

  def self.schema
    File.open(path_to_schema, 'r', &:read)
  end
end
