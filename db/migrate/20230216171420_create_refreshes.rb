class CreateRefreshes < ActiveRecord::Migration[6.1]
  def change
    create_table :refreshes do |t|
      t.integer :score_id
      t.integer :duration
      t.string :status

      t.timestamps
    end
  end
end
