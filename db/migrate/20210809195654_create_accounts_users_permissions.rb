class CreateAccountsUsersPermissions < ActiveRecord::Migration[6.1]
  def change
    create_table :accounts_users_user_permissions, id: false do |t|
      t.string :role
      t.integer :user_permission_id
      t.timestamps  
    end
  end
end
