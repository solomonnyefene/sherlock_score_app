class HomeController < KmAuthenticatedController
  after_action :close_reporting_db_connection
  # before_action :check_segment

  def index
    @product = current_user.products.first
    @account = @product.account
    @subscription = @account.subscription
    @last_export = db&.updated_at&.iso8601
    @has_data = db&.has_data?
    @admin_authenticated = current_user != true_user
    @timezones = timezones

    @accounts_user = AccountsUser.find_by(user_id: current_user.id, account_id: @account.id)
    @owners = @account.users.select{ |u| u.accounts_users.first.role === 'owner'}
    @scores = @product.scores.map do |score|
      score.slice('id', 'name', 'config', 'filter', 'status', 'status_changed_at', 'lookback')
    end
  end

  private

  def db
    begin
      @db ||= ReportingDB::Connection.new(@product.reporting_database, @product.timezone)
    rescue Mysql2::Error => e
      raise unless e.message.starts_with? 'Unknown database'
    end
  end

  def close_reporting_db_connection
    db.close unless db.nil?
  end

  def timezones
    ActiveSupport::TimeZone.all.map do |timezone|
      {
        value: timezone.tzinfo.name,
        label: timezone.name
      }
    end
  end

  # def check_segment
  #   if !current_user.products.first.account.integrated_segment
  #     redirect_to '/connect-segment' and return
  #   end
  # end
end
