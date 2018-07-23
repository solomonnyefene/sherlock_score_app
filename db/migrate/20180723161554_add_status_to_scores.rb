class AddStatusToScores < ActiveRecord::Migration[5.1]
  def change
    add_column :scores, :status, :string, default: :completed, null: false
    add_column :scores, :status_message, :text
  end
end
