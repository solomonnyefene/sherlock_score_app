class AddSegmentsTimestamps < ActiveRecord::Migration[5.1]
  def change
    add_column :segments, :created_at, :datetime, default: -> { 'CURRENT_TIMESTAMP' }, null: false
    add_column :segments, :refreshed_at, :datetime
  end
end
