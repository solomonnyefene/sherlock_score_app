class AddScopeAndDefaultToSegments < ActiveRecord::Migration[5.1]
  def change
    add_column :segments, :scope, :string, default: :user, null: false
    add_column :segments, :default, :boolean, default: false, null: false
  end
end
