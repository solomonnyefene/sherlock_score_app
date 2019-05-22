class CreatePlanLimits < ActiveRecord::Migration[5.2]
  def change
    create_table :plan_limits do |t|
      t.integer :name, default: 0, null: false
      t.integer :value
      t.belongs_to :plan

      t.timestamps
    end
  end
end
