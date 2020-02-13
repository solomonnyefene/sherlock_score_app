class CreateSubscriptionItems < ActiveRecord::Migration[6.0]
  def change
    create_table :subscription_items do |t|
      t.string :stripe_id
      t.string :stripe_plan_id
      t.belongs_to :subscription, null: false, foreign_key: true
      t.belongs_to :pricing_plan, foreign_key: true
      t.belongs_to :plan_license, foreign_key: true

      t.timestamps
    end
  end
end
