class CreateAlerts < ActiveRecord::Migration[5.1]
  def change
    create_table :alerts do |t|
      t.references :product, null: false

      # nullable foreign keys that are set depending on the alert type
      t.references :score
      t.references :segment
      t.references :connection_authorization
      t.references :activation

      t.string :name, null: false
      t.boolean :live, default: false, null: false
      t.column :type, "ENUM('segment', 'custom', 'score', 'activation_rate')", null: false
      t.column :channel, "ENUM('slack')", null: false
      t.column :frequency, "ENUM('realtime', 'daily')", null: false
      t.column :scope, "ENUM('user', 'account')", null: false
      t.json :filter_definition

      t.string :slack_channel_id

      t.timestamps null: false
      t.datetime :refreshed_at
      t.datetime :delivered_at

      t.index [:live, :frequency]
    end
  end
end
