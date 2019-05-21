class ChangeAmountToAmountInCents < ActiveRecord::Migration[5.2]
  def change
    rename_column :pricing_plans, :amount, :amount_in_cents
  end
end
