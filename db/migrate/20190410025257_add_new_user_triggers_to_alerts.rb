class AddNewUserTriggersToAlerts < ActiveRecord::Migration[5.2]
  def change
    # add: new_user, new_account
    change_column :alerts, :type, "ENUM('segment', 'custom', 'score', 'activation_rate', 'new_user', 'new_account')", null: false

    add_column :alerts, :new_user_action, "ENUM('signed_up', 'joined_account')", null: true, after: :filter_definition
  end
end
