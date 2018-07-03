class AddNameToScores < ActiveRecord::Migration[5.1]
  def up
    add_column :scores, :name, :string
    add_column :scores, :lookback, :int
    add_column :scores, :filter, :json, null: true
    change_column :scores, :config, :json, null: true

    Score.reset_column_information
    Score.find_each do |score|
      Score.transaction do
        db = ReportingDB::Connection.new(score.product.reporting_database)
        db.refresh!(score.id, event_weights: score.event_weights)
        db.close

        score.name = "Default Score"
        score.lookback = score.lookback_in_days
        score.save!
      end
    end

    change_column :scores, :lookback, :int, null: false
  end

  def down
    remove_column :scores, :name
    remove_column :scores, :lookback
  end

end
