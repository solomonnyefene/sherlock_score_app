class AddStripeIdsToSubscriptions < ActiveRecord::Migration[5.1]
  def change
    remove_column :subscriptions, :stripe_id, :string
    add_column :subscriptions, :stripe_card_id, :string
    add_column :subscriptions, :stripe_customer_id, :string
    add_column :subscriptions, :stripe_subscription_id, :string
    add_column :subscriptions, :stripe_plan_id, :string
    add_column :subscriptions, :stripe_subscription_item_id, :string
  end
end
