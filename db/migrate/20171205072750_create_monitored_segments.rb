class CreateMonitoredSegments < ActiveRecord::Migration[5.1]
  def change
    create_table :monitored_segments do |t|
      t.integer :score_id, null: false
      t.integer :connection_id, null: false
      t.integer :km_id
      t.integer :segment_type, null: false
      t.integer :segment
      t.json :config

      t.timestamps
    end
  end
end
