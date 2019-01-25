module ReportingDB
  def self.create(database, recreate: false)
    ReportingDB::Connection.raw do |db|
      db.query("DROP DATABASE IF EXISTS #{database}") if recreate
      db.query("CREATE DATABASE #{database}")
      db.query("USE #{database}")

      db.transaction do |db|
        schema.split("\n\n").each do |command|
          db.query(command)
        end 
      end
    end

  rescue Mysql2::Error => e
    Rails.logger.error([
      'msg="Could not load schema for reporting database."',
      "database=#{database}",
      "error='#{e.message}'",
    ].join(' '))

    raise
  end

  def self.set_config(database, timezone)
    database.query(%[
      INSERT INTO config (timezone, lowercase_identifiers)
      VALUES (?, 1)
    ], timezone)
  end

  def self.path_to_schema
    File.join(Rails.root, 'database', 'structure.sql')
  end

  def self.schema
    File.open(path_to_schema, 'r', &:read)
  end
end
