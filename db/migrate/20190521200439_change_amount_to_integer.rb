class ChangeAmountToInteger < ActiveRecord::Migration[5.2]
  def change
    change_column :pricing_plans, :amount_in_cents, :integer
  end
end
