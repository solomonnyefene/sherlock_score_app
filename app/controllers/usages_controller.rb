class UsagesController < KmAuthenticatedController
  load_and_authorize_resource :product

  after_action :close_reporting_db_connection

  def show
    @mau = db.count_all_users_within_lookback(lookback: 30)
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
