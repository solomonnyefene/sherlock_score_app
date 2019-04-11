class AddFilterColumnsToAlerts < ActiveRecord::Migration[5.2]
  def change
    rename_column :alerts, :filter_definition, :custom_filter

    add_column :alerts, :score_filter, :json, null: true, after: :scope
    add_column :alerts, :activation_filter, :json, null: true, after: :scope
  end
end
