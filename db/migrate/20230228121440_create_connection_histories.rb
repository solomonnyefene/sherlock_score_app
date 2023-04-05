class CreateConnectionHistories < ActiveRecord::Migration[6.1]
  def change
    create_table :connection_histories do |t|
      t.integer :connection_id
      t.integer :successful_account
      t.integer :successful_accounts
      t.integer :failed_contacts
      t.integer :failed_accounts

      t.timestamps
    end
  end
end
