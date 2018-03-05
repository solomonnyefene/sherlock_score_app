class DropPlanNameFromSubscriptions < ActiveRecord::Migration[5.1]
  def change
    remove_column :subscriptions, :name, :string
  end
end
