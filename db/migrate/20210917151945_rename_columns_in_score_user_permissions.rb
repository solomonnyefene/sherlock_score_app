class RenameColumnsInScoreUserPermissions < ActiveRecord::Migration[6.1]
  def change
    rename_column :score_user_permissions,:view,  :view_profile
    rename_column :score_user_permissions,:view_edit,  :view_edit_profile
  end
end
