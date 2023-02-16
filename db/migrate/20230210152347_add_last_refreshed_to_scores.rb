class AddLastRefreshedToScores < ActiveRecord::Migration[6.1]
  def change
    add_column :scores, :last_refreshed, :datetime
  end
end
