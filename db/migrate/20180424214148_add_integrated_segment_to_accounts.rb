class AddIntegratedSegmentToAccounts < ActiveRecord::Migration[5.1]
  def up
    add_column :accounts, :integrated_segment, :boolean
    Account.reset_column_information
    Account.update_all(integrated_segment: true)
  end

  def down
    remove_column :accounts, :integrated_segment
  end

end
