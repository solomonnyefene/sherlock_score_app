class AddUserIdToConnections < ActiveRecord::Migration[5.1]
  def change
    add_column :connections, :user_id, :string, :null => false
  end
end
