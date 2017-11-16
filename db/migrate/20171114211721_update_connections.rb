class UpdateConnections < ActiveRecord::Migration[5.1]
  def change
    remove_column :connections, :uid
    remove_column :connections, :source
    rename_column :connections, :source_version, :provider_version
  end
end
