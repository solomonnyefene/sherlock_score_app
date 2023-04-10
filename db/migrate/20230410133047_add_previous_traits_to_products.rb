class AddPreviousTraitsToProducts < ActiveRecord::Migration[6.1]
  def change
    add_column :products, :prev_owner_name_trait, :string
    add_column :products, :prev_owner_email_trait, :string
  end
end
