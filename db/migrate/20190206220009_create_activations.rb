class CreateActivations < ActiveRecord::Migration[5.1]
  def change
    create_table :activations do |t|
      t.references :score
      t.string :scope, null: false
      t.json :steps_json, null: false
    end
  end
end
