class CreateScoreUserPermissions < ActiveRecord::Migration[6.1]
  def change
    create_table :score_user_permissions do |t|
      t.integer :score_id
      t.integer :user_id
      t.boolean :no_access, default: false
      t.boolean :view, default: false
      t.boolean :view_edit, default: true
      t.timestamps
    end
  end
end
