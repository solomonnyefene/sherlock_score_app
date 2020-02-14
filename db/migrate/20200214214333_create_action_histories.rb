class CreateActionHistories < ActiveRecord::Migration[6.0]
  def change
    create_table :action_histories do |t|
      t.belongs_to :alert, null: false, foreign_key: true
      t.json :subject_ids
      t.json :payload

      t.timestamps
    end
  end
end
