class AddReceivedDataToAccounts < ActiveRecord::Migration[5.1]
  def change
    add_column :accounts, :received_data, :boolean, default: false, null: false
  end
end
