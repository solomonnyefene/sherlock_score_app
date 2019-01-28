class HomeController < KmAuthenticatedController
  def index
    @product = current_user.products.first
    @account = @product.account
    @subscription = @account.subscription

    ReportingDB::Connection.for_product(@product) do |db|
      @last_export = db.updated_at.iso8601
      @has_data = db.has_data?
    end

    @admin_authenticated = current_user != true_user
    @timezones = timezones

    @accounts_user = AccountsUser.find_by(user_id: current_user.id, account_id: @account.id)
    @owners = @account.users.select{ |u| u.accounts_users.first.role === 'owner'}
    @scores = @product.scores.map do |score|
      score.slice('id', 'name', 'config', 'filter', 'status', 'status_changed_at', 'lookback')
    end
  end

  private

  def timezones
    ActiveSupport::TimeZone.all.map do |timezone|
      {
        value: timezone.tzinfo.name,
        label: timezone.name
      }
    end
  end
end
