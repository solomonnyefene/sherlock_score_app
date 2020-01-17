class CreateTargets < ActiveRecord::Migration[6.0]
  def change
    create_table :targets do |t|
      t.string :name, null: false
      t.json :detail
      t.belongs_to :alert, null: false, foreign_key: true
      t.belongs_to :connection_authorization, null: false, foreign_key: true

      t.timestamps
    end
  end
end
