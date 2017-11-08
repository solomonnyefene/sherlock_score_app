class CreateConnections < ActiveRecord::Migration[5.1]
  def change
    create_table :connections do |t|
      t.string :source
      t.decimal :source_version
      t.integer :product_id
      t.integer :monitored_segment_count, :default => 0
      t.json :config
      t.json :credentials
      t.boolean :active, :default => true

      t.timestamps
    end
  end
end
