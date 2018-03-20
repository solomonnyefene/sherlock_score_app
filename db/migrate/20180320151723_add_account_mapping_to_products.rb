class AddAccountMappingToProducts < ActiveRecord::Migration[5.1]
  def change
    add_column :products, :account_id_mapping, :string
    add_column :products, :account_display_name_mapping, :string
  end
end
