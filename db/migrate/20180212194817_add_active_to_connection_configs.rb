class AddActiveToConnectionConfigs < ActiveRecord::Migration[5.1]
  def change
    rename_table :connections, :connection_authorizations
    rename_table :connection_configs, :connections
    remove_column :connections, :bucket, :integer
    remove_column :connections, :km_monitored_segment_id, :integer
    add_column :connections, :active, :boolean, default: true, null: false
    add_column :connections, :default_segment, :integer
    add_column :connections, :product_id, :integer
    add_column :connections, :integration, :string, null: false
    rename_column :connections, :connection_id, :connection_authorization_id
    remove_column :connection_authorizations, :provider_version, :string
    remove_column :connection_authorizations, :config, :json
    remove_column :connection_authorizations, :active, :boolean
    remove_column :connection_authorizations, :monitored_segment_count, :integer
    rename_column :connection_authorizations, :provider, :integration
    add_column :connection_authorizations, :metadata, :json
  end
end
