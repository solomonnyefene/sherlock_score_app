class AddActiveToConnectionConfigs < ActiveRecord::Migration[5.1]
  def change
    add_column :connection_configs, :active, :boolean, default: true, null: false
  end
end
