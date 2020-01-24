class ChangeTargetConnectionNull < ActiveRecord::Migration[6.0]
  def change
    change_column_null :targets, :connection_authorization_id, true
  end
end
