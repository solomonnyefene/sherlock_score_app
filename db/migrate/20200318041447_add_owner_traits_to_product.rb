class AddOwnerTraitsToProduct < ActiveRecord::Migration[6.0]
  def change
    add_column :products, :owner_name_trait, :string, default: :owner_name
    add_column :products, :owner_email_trait, :string, default: :owner_email
  end
end
