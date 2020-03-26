class CreateEmailSignatures < ActiveRecord::Migration[6.0]
  def change
    create_table :email_signatures do |t|
      t.belongs_to :user, null: false, foreign_key: true
      t.json :content

      t.timestamps
    end
  end
end
