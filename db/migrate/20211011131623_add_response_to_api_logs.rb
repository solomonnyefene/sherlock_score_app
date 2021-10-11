class AddResponseToApiLogs < ActiveRecord::Migration[6.1]
  def change
    add_column :api_logs, :response, :text
  end
end
