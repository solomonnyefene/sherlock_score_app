class AddTimezoneToProducts < ActiveRecord::Migration[5.1]
  def change
    add_column :products, :timezone, :string, null: false, default: 'UTC'
  end
end
