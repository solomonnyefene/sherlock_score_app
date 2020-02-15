class CreateAccountLimits < ActiveRecord::Migration[6.0]
  def change
    create_table :account_limits do |t|
      t.belongs_to :account, null: false, foreign_key: true
      t.integer :mtu
      t.integer :seats
      t.integer :actions
      t.integer :segments
      t.integer :scores
      t.boolean :premium_actions
      t.boolean :stories

      t.timestamps
    end
  end
end
