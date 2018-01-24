class AddReportingDatabaseToProducts < ActiveRecord::Migration[5.1]
  def change
    add_column :products, :reporting_database, :string
  end
end
