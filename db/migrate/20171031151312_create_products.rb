class CreateProducts < ActiveRecord::Migration[5.1]
  def change
    create_table :products do |t|
      t.references :account, null: false
      t.integer :km_product_id, null: false
      t.string :km_auth_token, null: false
      t.timestamps null: false
    end

    add_index :products, :km_product_id
  end
end
