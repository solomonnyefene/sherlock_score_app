class AddIntercomTagIdsToAlerts < ActiveRecord::Migration[6.1]
  def change
    add_column :alerts, :intercom_tag_ids, :string
  end
end
