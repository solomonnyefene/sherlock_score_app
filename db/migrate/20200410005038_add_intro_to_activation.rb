class AddIntroToActivation < ActiveRecord::Migration[6.0]
  def change
    add_column :activations, :intro, :json
  end
end
