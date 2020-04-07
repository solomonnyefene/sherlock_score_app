class CreateActivationSteps < ActiveRecord::Migration[6.0]
  def change
    create_table :activation_steps do |t|
      t.json :filter
      t.belongs_to :activation, null: false, foreign_key: true
      t.json :description

      t.timestamps
    end
  end
end
