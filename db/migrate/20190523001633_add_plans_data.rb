class AddPlansData < ActiveRecord::Migration[5.2]
  def up
    Rake::Task['plans:default_plans'].invoke
  end

  def down
    Plan.destroy_all
  end
end
