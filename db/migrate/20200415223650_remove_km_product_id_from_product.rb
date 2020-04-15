class RemoveKmProductIdFromProduct < ActiveRecord::Migration[6.0]
  def change
    remove_column :products, :km_auth_token
    remove_column :products, :km_product_id
  end
end
