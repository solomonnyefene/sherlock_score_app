class CreateActivationBlocks < ActiveRecord::Migration[6.0]
  def change
    create_table :activation_blocks do |t|
      t.json :content
      t.belongs_to :activation, null: false, foreign_key: true

      t.timestamps
    end
  end
end
