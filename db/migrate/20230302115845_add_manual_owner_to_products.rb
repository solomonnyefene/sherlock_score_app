class AddManualOwnerToProducts < ActiveRecord::Migration[6.1]
  def change
    add_column :products, :manual_owner, :boolean, default: false
  end
end
