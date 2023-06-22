class SetDefaultForSetOwnerOnProducts < ActiveRecord::Migration[6.1]
  def change
    change_column :products, :set_owner_manually, default: true
    change_column :products, :apply_account_owner, default: true
  end
end
