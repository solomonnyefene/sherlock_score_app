class AddActiveToActivationStep < ActiveRecord::Migration[6.0]
  def change
    add_column :activation_steps, :active_at, :datetime
  end
end
