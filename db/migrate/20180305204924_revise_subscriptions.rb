class ReviseSubscriptions < ActiveRecord::Migration[5.1]
  def change
    add_column :subscriptions, :last_four, :string
    add_column :subscriptions, :stripe_card_id, :string
    add_column :subscriptions, :stripe_customer_id, :string
    add_column :subscriptions, :stripe_subscription_id, :string
    add_column :subscriptions, :stripe_subscription_item_id, :string
    add_column :subscriptions, :stripe_plan_id, :string

    remove_column :subscriptions, :stripe_id, :integer
    remove_column :subscriptions, :name, :string
  end
end
