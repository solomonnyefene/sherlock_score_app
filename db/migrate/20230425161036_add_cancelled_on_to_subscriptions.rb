class AddCancelledOnToSubscriptions < ActiveRecord::Migration[6.1]
  def change
    add_column :subscriptions, :cancelled_on, :datetime
  end
end
