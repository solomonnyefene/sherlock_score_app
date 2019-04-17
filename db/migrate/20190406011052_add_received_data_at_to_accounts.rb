class AddReceivedDataAtToAccounts < ActiveRecord::Migration[5.1]
  def change
    add_column :accounts, :received_data_at, :datetime, null: true

    Account.where(received_data: true).update_all(received_data_at: Time.now - 2.days)
  end
end
