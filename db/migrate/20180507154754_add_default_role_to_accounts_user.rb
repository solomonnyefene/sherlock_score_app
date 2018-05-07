class AddDefaultRoleToAccountsUser < ActiveRecord::Migration[5.1]
  def up
    change_column :accounts_users, :role, :integer, default: 0
  end

  def down
    change_column :accounts_users, :role, :integer, default: nil
  end
end
