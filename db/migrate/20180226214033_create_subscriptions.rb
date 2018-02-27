class CreateSubscriptions < ActiveRecord::Migration[5.1]
  def change
    create_table :subscriptions do |t|
      t.references :account, null: false
      t.integer :stripe_id
      t.string :name, null: false
      t.string :status, null: false
      t.datetime :trial_end
    end
  end
end
