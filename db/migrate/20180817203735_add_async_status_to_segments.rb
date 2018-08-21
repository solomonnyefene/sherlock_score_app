class AddAsyncStatusToSegments < ActiveRecord::Migration[5.1]
  def change
    add_column :segments, :status, :string, default: :completed, null: false
    add_column :segments, :status_message, :text
    add_column :segments, :status_changed_at, :datetime, default: -> { 'CURRENT_TIMESTAMP' }, null: false
  end
end
