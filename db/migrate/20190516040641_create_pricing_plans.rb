# frozen_string_literal: true

class CreatePricingPlans < ActiveRecord::Migration[5.2]
  def change
    create_table :pricing_plans do |t|
      t.belongs_to :plan, foreign_key: true
      t.string :amount
      t.string :interval
      t.string :stripe_plan_id

      t.timestamps
    end
  end
end
