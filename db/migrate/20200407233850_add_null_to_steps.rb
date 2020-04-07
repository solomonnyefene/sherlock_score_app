class AddNullToSteps < ActiveRecord::Migration[6.0]
  def change
    change_column :activations, :steps, :json, null: true
  end
end
