class RefreshReportingDb < ActiveRecord::Migration[5.1]
  def up
    Score.find_each do |score|
      if !score.events.empty?
        db = ReportingDB::Connection.new(score.product.reporting_database)
        db.refresh!(score.id, event_weights: score.events)
        db.close
      end
    end
  end
end
