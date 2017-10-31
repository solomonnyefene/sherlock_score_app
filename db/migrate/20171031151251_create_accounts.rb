class CreateAccounts < ActiveRecord::Migration[5.1]
  def change
    create_table :accounts do |t|
      t.integer :km_account_id, null: false
      t.timestamps null: false
    end

    add_index :accounts, :km_account_id
  end
end
