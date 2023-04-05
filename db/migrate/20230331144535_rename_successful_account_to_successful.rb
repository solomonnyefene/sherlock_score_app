class RenameSuccessfulAccountToSuccessful < ActiveRecord::Migration[6.1]
  def change
    rename_column :connection_histories, :successful_account, :successful_contacts
  end
end
