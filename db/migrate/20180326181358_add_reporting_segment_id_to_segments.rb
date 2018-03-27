class AddReportingSegmentIdToSegments < ActiveRecord::Migration[5.1]
  def change
    add_column :segments, :default_segment_id, :integer

    change_column :segments, :created_by_user_id, :integer, null: true
    change_column :segments, :name, :string, null: true
    change_column :segments, :filter_definition, :json, null: true
  end
end
