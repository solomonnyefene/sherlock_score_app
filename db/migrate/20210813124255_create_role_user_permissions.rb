class CreateRoleUserPermissions < ActiveRecord::Migration[6.1]
  def change
    create_table :roles_user_permissions do |t|
      t.string :role
      t.integer :user_permission_id
      t.timestamps
    end
  end
end
