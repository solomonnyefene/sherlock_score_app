class AddRoleIdToRolesUsersPermissions < ActiveRecord::Migration[6.1]
  def change
    add_column :roles_user_permissions, :role_id, :integer
  end
end
