class AddReceivedDataToAccounts < ActiveRecord::Migration[5.1]
  def change
    add_column :accounts, :received_data, :boolean, default: true, null: false
  end
end
