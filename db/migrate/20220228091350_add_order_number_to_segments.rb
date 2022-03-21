class AddOrderNumberToSegments < ActiveRecord::Migration[6.1]
  def change
    add_column :segments, :order_number, :integer, default: 0
  end
end
