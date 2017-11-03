class CreateScores < ActiveRecord::Migration[5.1]
  def change
    create_table :scores do |t|
      t.references :product, null: false
      t.json :config, null: false

      t.timestamps null: false
    end
  end
end
