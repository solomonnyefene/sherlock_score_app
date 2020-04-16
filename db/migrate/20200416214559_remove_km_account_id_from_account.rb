class RemoveKmAccountIdFromAccount < ActiveRecord::Migration[6.0]
  def change
    remove_column :accounts, :km_account_id
  end
end
