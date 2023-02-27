class AddDefaultForRefresh < ActiveRecord::Migration[6.1]
  def change
    change_column_default :refreshes, :status, Refresh::ENQUEUED
  end
end
