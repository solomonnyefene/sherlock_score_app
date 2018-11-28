module ReportingDB
  def self.load_schema_for(km_key)
    database = "sherlock_data_#{km_key}"
    connection = ReportingDB::Connection.new(nil, nil)
    connection.query("CREATE DATABASE #{database}")
    connection.close

    connection = ReportingDB::Connection.new(database, nil)
    txn_successful = connection.transaction do |db|
      schema.split("\n\n").each do |command|
        db.execute(command.squish)
      end
    end

    raise "Schema loading failed" unless txn_successful
    true
  rescue Exception => e
    Rails.logger.error([
      'msg="Could not load schema for reporting database."',
      "km_key=#{km_key}",
      "error='#{e.message}'",
    ].join(' '))

    false
  ensure
    connection&.close
  end

  def self.path_to_schema
    File.join(Rails.root, 'reporting_db', 'structure.sql')
  end

  def self.schema
    File.open(path_to_schema, 'r', &:read)
  end
end
