module DatabaseFactory
  def self.create(database, recreate: false)
    ::Query::Connection.open(nil) do |connection|
      connection.query("DROP DATABASE IF EXISTS #{database}") if recreate
      connection.query("CREATE DATABASE #{database}")
      connection.query("USE #{database}")

      connection.transaction do
        schema.split("\n\n").each do |command|
          connection.query(command)
        end
      end
    end
  end

  def self.set_config(database, timezone)
    ::Query::Connection.open(database) do |connection|
      connection.query(%[
        INSERT INTO config (timezone, lowercase_identifiers)
        VALUES (?, 1)
      ], timezone)
    end
  end

  def self.schema
    File.open(path_to_schema, 'r', &:read)
  end

  def self.path_to_schema
    File.join(File.dirname(File.expand_path(__FILE__)), 'schema.sql')
  end
end
