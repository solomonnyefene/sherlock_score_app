class ChangePayloadAndResponseCodeToText < ActiveRecord::Migration[6.1]
  def change
    change_column :api_logs, :payload, :text
    change_column :api_logs, :response_code, :text
    change_column :api_logs, :response, :text
  end
end
