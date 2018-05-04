class AddRoleToAccountsUsers < ActiveRecord::Migration[5.1]
  def up
    add_column :accounts_users, :role, :integer
    AccountsUser.reset_column_information
    AccountsUser.update_all(role: 'owner')
  end

  def down
    remove_column :accounts_users, :role
  end
end
