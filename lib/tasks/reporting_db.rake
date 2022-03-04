namespace :reporting_db do
  desc "Add events_not_triggered to the reporting database"
  task add_events_not_triggered: :environment do
    Product.all.each do |product|
      ::Query::Connection.open(product.reporting_database) do |connection|
        connection.query(
          %[ALTER TABLE group_calculations
              ADD COLUMN events_not_triggered VARCHAR(250) DEFAULT NULL]
        )
        connection.query(
          %[ALTER TABLE user_calculations
              ADD COLUMN events_not_triggered VARCHAR(250) DEFAULT NULL]
        )
      end
    rescue StandardError
    end
  end

  desc "Add event_usage to the reporting database"
  task add_event_usage: :environment do
    Product.all.each do |product|
      ::Query::Connection.open(product.reporting_database) do |connection|
        connection.query(
          %[ALTER TABLE group_calculations
              ADD COLUMN event_usage_decreased VARCHAR(250) DEFAULT NULL]
        )
        connection.query(
          %[ALTER TABLE group_calculations
              ADD COLUMN event_usage_increased VARCHAR(250) DEFAULT NULL]
        )
      end
    rescue StandardError
    end
  end

  desc "Add top_events to the reporting database"
  task add_top_events: :environment do
    Product.all.each do |product|
      ::Query::Connection.open(product.reporting_database) do |connection|
        connection.query(
          %[ALTER TABLE group_calculations
              ADD COLUMN top_events_90_days VARCHAR(250) DEFAULT NULL]
        )
      end
    rescue StandardError
    end
  end

  desc "Drop inactive reporting databases"
  task drop_inactive: :environment do
    active_ids = Product.active.pluck(:id)
    Product.where.not(id: active_ids).pluck(:reporting_database).each do |name|
      ::Query::Connection.open(nil) do |connection|
        connection.query("DROP DATABASE IF EXISTS #{name}")
      end
    end
  end
  desc "Add data_type to the reporting database user and group traits"
  task add_data_type: :environment do
    Product.all.each do |product|
      ::Query::Connection.open(product.reporting_database) do |connection|
        connection.query(
          %[ALTER TABLE group_traits
              ADD COLUMN data_type VARCHAR(250) NOT NULL DEFAULT 'string']
        )
        connection.query(
          %[ALTER TABLE user_traits
              ADD COLUMN data_type VARCHAR(250) NOT NULL DEFAULT 'string']
        )
      end
    rescue StandardError
    end
  end
end
