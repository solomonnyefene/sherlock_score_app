class RenameManualOwnerOnProducts < ActiveRecord::Migration[6.1]
  def change
    rename_column :products , :manual_owner, :set_owner_manually
    add_column :products, :apply_account_owner, :boolean,  default: false 
  end
end
