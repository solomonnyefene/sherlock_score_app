class RenameAlertType < ActiveRecord::Migration[6.0]
  def change
    rename_column :alerts, :type, :filter_type
  end
end
