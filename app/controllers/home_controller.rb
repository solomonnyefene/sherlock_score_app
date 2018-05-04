class HomeController < KmAuthenticatedController
  after_action :close_reporting_db_connection
  before_action :check_segment

  def index
    @product = @current_user.products.first
    @account = @product.account
    @accounts_user = AccountsUser.find_by(user_id: current_user.id, account_id: @account.id)
    @subscription = @account.subscription
    @last_export = db ? db.updated_at : nil
    @admin_authenticated = session[:admin_authenticated]
  end

  private

  def db
    begin
      @db ||= ReportingDB::Connection.new(@product.reporting_database)
    rescue Mysql2::Error => e
      raise unless e.message.starts_with? 'Unknown database'
    end
  end

  def close_reporting_db_connection
    db.close unless db.nil?
  end

  def check_segment
    if !@current_user.products.first.account.integrated_segment
      redirect_to '/connect-segment' and return
    end
  end
end
