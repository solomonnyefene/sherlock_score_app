class CreatePlanLicenses < ActiveRecord::Migration[6.0]
  def change
    create_table :plan_licenses do |t|
      t.belongs_to :pricing_plan, null: false, foreign_key: true
      t.integer :threshold
      t.string :name
      t.string :stripe_plan_id
      t.string :unit_price_in_cents

      t.timestamps
    end
  end
end
