class AddOmniauthToConnections < ActiveRecord::Migration[5.1]
  def change
    add_column :connections, :provider, :string
    add_column :connections, :uid, :string
  end
end
