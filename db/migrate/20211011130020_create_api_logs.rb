class CreateApiLogs < ActiveRecord::Migration[6.1]
  def change
    create_table :api_logs do |t|
      t.string :channel
      t.text :payload
      t.integer :score_id
      t.integer :account_id
      t.string :direction
      t.string :response_code
      t.timestamps
    end
  end
end
