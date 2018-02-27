class AddLimitsToAccounts < ActiveRecord::Migration[5.1]
  def change
    add_column :accounts, :monthly_active_users_allowed, :integer, null: false, default: 10_000
    add_column :accounts, :scoring_profiles_allowed, :integer, null: false, default: 3
    add_column :accounts, :seats_allowed, :integer, null: false, default: 20
    add_column :accounts, :custom_segments_allowed, :integer, null: false, default: 10
  end
end
