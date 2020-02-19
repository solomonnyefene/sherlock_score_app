class HomeController < KmAuthenticatedController
  def index
    @product = current_user.products.first
    @account = @product.account
    @subscription = @account.subscription

    @updated_at = Time.now.iso8601 # FIXME: deprecated

    received_data_at = @account.received_data_at

    @has_data = if received_data_at.nil?
                  false
                else
                  # if we have received data, ignore it until after midnight on the day it's
                  # first detected. We don't include data from today when building scores, so
                  # if the customer has access to the app immediately, the scores are all zero
                  # and the app is mostly useless
                  timezone = ActiveSupport::TimeZone.new(@product.timezone)
                  received_data_at = timezone.at(received_data_at.to_i)
                  received_data_at.to_date < timezone.now.to_date
                end

    @admin_authenticated = current_user != true_user
    @timezones = timezones

    @accounts_user = AccountsUser.find_by(user_id: current_user.id, account_id: @account.id)
    @owners = @account.users.select { |u| u.accounts_users.first.role === 'owner' }
    @scores = @product.scores.map do |score|
      score
        .slice('id', 'name', 'config', 'filter', 'status', 'status_changed_at', 'lookback')
        .merge(default: score.default_for?(current_user))
    end
    @features = Gatekeeper.features.each_with_object({}) do |feature, memo|
      memo[feature] = Gatekeeper.enabled?(feature, current_user)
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

  def account_limits
    @account_limits ||= @account.account_limit&.limits
  end
  helper_method :account_limits
end
