class CreateAccountsUsers < ActiveRecord::Migration[5.1]
  def change
    create_table :accounts_users do |t|
      t.references :user, null: false
      t.references :account, null: false
      t.timestamps null: false
    end
  end
end
