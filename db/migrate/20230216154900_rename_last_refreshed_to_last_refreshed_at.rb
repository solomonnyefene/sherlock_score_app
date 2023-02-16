class RenameLastRefreshedToLastRefreshedAt < ActiveRecord::Migration[6.1]
  def change
    rename_column :scores, :last_refreshed, :last_refreshed_at
  end
end
