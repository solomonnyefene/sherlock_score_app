class AddKmKeyToProducts < ActiveRecord::Migration[5.1]
  def change
    add_column :products, :km_key, :string
  end
end
