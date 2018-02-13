class CreateSegments < ActiveRecord::Migration[5.1]
  def change
    create_table :segments do |t|
      t.references :product
      t.integer :created_by_user_id, null: false
      t.string :name, null: false
      t.json :filter_definition, null: false
    end
  end
end
