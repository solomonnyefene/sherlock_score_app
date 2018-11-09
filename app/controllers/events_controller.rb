class EventsController < Queries::QueryController
  load_and_authorize_resource :product

  after_action :close_reporting_db_connection

  def index
    @events = db.events
  end

  private

  def db
    @db ||= ReportingDB::Connection.new(@product.reporting_database, @product.timezone)
  end

  def close_reporting_db_connection
    db.close
  end
end
