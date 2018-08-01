class AddStatusToScores < ActiveRecord::Migration[5.1]
  def change
    add_column :scores, :status, :string, default: :completed, null: false
    add_column :scores, :status_message, :text
    add_column :scores, :status_changed_at, :datetime, default: -> { 'CURRENT_TIMESTAMP' }, null: false
  end
end
