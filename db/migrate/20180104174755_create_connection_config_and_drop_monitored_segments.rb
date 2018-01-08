class CreateConnectionConfigAndDropMonitoredSegments < ActiveRecord::Migration[5.1]
  def change
    create_table :connection_configs do |t|
      t.integer :score_id, null: false
      t.integer :connection_id, null: false
      t.integer :custom_segment_id
      t.integer :bucket
      t.integer :km_monitored_segment_id
      t.json :config
    end

    drop_table :monitored_segments
  end
end
