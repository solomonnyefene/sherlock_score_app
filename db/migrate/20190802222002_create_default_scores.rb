class CreateDefaultScores < ActiveRecord::Migration[5.2]
  def change
    create_table :default_scores do |t|
      t.belongs_to :score
      t.belongs_to :user

      t.timestamps
    end
  end
end
