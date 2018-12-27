class AddNameToScores < ActiveRecord::Migration[5.1]
  def up
    add_column :segments, :score_id, :int
    add_column :scores, :name, :string
    add_column :scores, :lookback, :int
    add_column :scores, :filter, :json, null: true
    change_column :scores, :config, :json, null: true

    Score.reset_column_information
    Score.find_each do |score|
      Score.transaction do
        Segment.reset_column_information
        Segment.transaction do
          product = score.product
          db = ReportingDB::Connection.new(product.reporting_database, product.timezone)
          db.refresh!(score.id, event_weights: score.events, lookback: score.lookback)
          db.close

          score.name = "Default Score"
          score.lookback = score.lookback_in_days
          score.save!

          Segment.where(product_id: score.product_id).update_all(score_id: score.id)
        end
      end
    end

    change_column :scores, :lookback, :int, null: false
    change_column :segments, :score_id, :int, null: false
  end

  def down
    remove_column :scores, :name
    remove_column :scores, :lookback
    remove_column :scores, :filter
    remove_column :segments, :score_id
  end

end
