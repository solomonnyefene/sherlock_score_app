class KmRegistrationsController < AuthenticatedController
  UNABLE_TO_REGISTER = "We're experiencing some technical difficulties and are unable to create new accounts at this time.  We apologize for any inconvenience and ask that you please try again later.".freeze

  before_action :register_with_km, only: :create

  rescue_from ActiveRecord::RecordNotSaved, with: :unable_to_register
  rescue_from ActiveRecord::RecordInvalid, with: :unable_to_register

  attr_reader :payload

  def new; end

  def create
    account = current_user.accounts.create(account_params)
    account.products.create(product_params)
    accounts_user = AccountsUser.find_by(account_id: account.id, user_id: current_user.id)
    accounts_user.update(role: 'owner')
    Subscription.create(account: account, **subscription_params)

    redirect_to '/connect-segment'
  end

  private

  def timezone
    params.require(:timezone)
  end

  def register_with_km
    @payload = Kissmetrics::CAR::Registration.create!(timezone: timezone).payload

    unable_to_register if payload.blank?
  end

  def unable_to_register
    redirect_to new_km_registration_path, notice: UNABLE_TO_REGISTER
  end

  def account_params
    { km_account_id: payload[:account_id] }
  end

  def product_params
    {
      km_product_id: payload[:product_id],
      km_auth_token: payload[:token],
      reporting_database: "score_data_#{payload[:product_id].to_i}",
      km_key: payload[:km_key],
      timezone: timezone,
      account_id_mapping: 'group id',
      account_display_name_mapping: 'name'
    }
  end

  def subscription_params
    { status: 'trialing', trial_end: 17.days.from_now }
  end
end
