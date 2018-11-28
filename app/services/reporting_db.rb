module ReportingDB
  def self.load_schema_for(km_key)
    # config = $reporting_db_config.merge('database' => "sherlock_data_#{km_key}")

    # ActiveRecord::Tasks::DatabaseTasks.create(config)
    # ActiveRecord::Tasks::DatabaseTasks.load_schema(config, :sql, $reporting_db_schema)

    true
  rescue Exception => e
    Rails.logger.error([
      'msg="Could not load schema for reporting database."',
      "km_key=#{km_key}",
      "error='#{e.message}'",
    ].join(' '))

    false
  end
end
