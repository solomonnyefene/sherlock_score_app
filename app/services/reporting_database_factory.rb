# This module is responsible for creating reporting databases and configuring
# the pipeline through the `config` table.
#
# The reporting schema itself is located in db/reporting-schema.sql. The database
# and tables are created when a product is created.
#
# See github.com/sherlockscore/pipeline for more information.
#
module ReportingDatabaseFactory
  def self.create(database)
    ::Query::Connection.open(nil) do |connection|
      connection.query("CREATE DATABASE #{database}")
      connection.query("USE #{database}")

      connection.transaction do
        schema.split("\n\n").each do |command|
          connection.query(command)
        end
      end
    end

    
  end
  def self.drop(database)
    begin
    ::Query::Connection.open(nil) do |connection|
      connection.query("DROP DATABASE #{database}")
    end
  rescue Mysql2::Error => e
    puts e.inspect 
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
    File.join(File.dirname(File.expand_path(__FILE__)), '..', '..', 'db', 'reporting-schema.sql')
  end
end
