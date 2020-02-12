class AddLiveAtToPlans < ActiveRecord::Migration[6.0]
  def change
    add_column :plans, :live_at, :datetime
  end
end
