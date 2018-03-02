class AddCardInformationToSubscriptions < ActiveRecord::Migration[5.1]
  def change
    add_column :subscriptions, :last_four, :string
    remove_column :subscriptions, :stripe_id, :integer
    add_column :subscriptions, :stripe_id, :string
  end
end
