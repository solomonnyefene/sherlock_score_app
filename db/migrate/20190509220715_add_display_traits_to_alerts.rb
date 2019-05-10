class AddDisplayTraitsToAlerts < ActiveRecord::Migration[5.2]
  def change
    add_column :alerts, :display_traits, :json, null: true, after: :slack_channel_id
  end
end
