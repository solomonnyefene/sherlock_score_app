class UsagesController < KmAuthenticatedController
  load_and_authorize_resource :product

  after_action :close_reporting_db_connection

  def show
    # TODO: will need a query for getting monthly active users
    @mau = db.count_active_users(lookback: 30)
    @account = @product.account
  end

  private

  def db
    @db ||= ReportingDB::Connection.new(@product.reporting_database, @product.timezone)
  end

  def close_reporting_db_connection
    db.close
  end
end
