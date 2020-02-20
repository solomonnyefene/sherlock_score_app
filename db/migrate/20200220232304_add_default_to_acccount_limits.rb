class AddDefaultToAcccountLimits < ActiveRecord::Migration[6.0]
  def change
    change_column :account_limits, :premium_actions, :boolean, default: false
    change_column :account_limits, :stories, :boolean, default: false
  end
end
