class NullifyColsInConnections < ActiveRecord::Migration[5.1]
  def change
    change_column_null :connections, :provider, false
    change_column_null :connections, :product_id, false
  end
end
