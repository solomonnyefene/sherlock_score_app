class ChangeRoleIdInRolesUserPermissionsToUserRoleId < ActiveRecord::Migration[6.1]
  def change
    rename_column :roles_user_permissions, :role_id, :user_role_id
  end
end
