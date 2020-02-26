class AddPremiumConnectionToAccountLimit < ActiveRecord::Migration[6.0]
  def change
    add_column :account_limits, :premium_connections, :boolean
  end
end
