class SetDefaultForSetOwnerOnProducts < ActiveRecord::Migration[6.1]
  def change
    change_column :products, :set_owner_manually, :boolean, default: true
    change_column :products, :apply_account_owner, :boolean, default: true
  end
end
