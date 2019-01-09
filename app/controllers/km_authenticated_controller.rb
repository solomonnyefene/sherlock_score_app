class KmAuthenticatedController < AuthenticatedController
  before_action :register_with_km, unless: :registered_with_km?

  private

  def register_with_km
    account = current_user.accounts.create(account_params)
    product = account.products.create(product_params)

    if product.valid?
      Subscription.create(account: account, **subscription_params)
      ReportingDB.create(reporting_database)
      redirect_to root_path
    else
      render_error(status: 400, messages: product.errors.full_messages)
    end
  end

  # NOTE: If we move away from the single product model, we will have to
  # namespace routes with product IDs and perform authentication against the
  # "current" product
  def registered_with_km?
    current_user.products.any?(&:km_auth_token?)
  end

  def account_params
    { km_account_id: 0 }
  end

  def product_params
    {
      km_product_id: 0,
      km_auth_token: 'x',
      reporting_database: reporting_database,
      km_key: key,
      account_id_mapping: 'group id',
      account_display_name_mapping: 'name'
    }
  end

  def subscription_params
    { status: 'trialing', trial_end: 17.days.from_now }
  end

  def reporting_database
    @reporting_database ||= "sherlock_data_#{key}"
  end

  def key
    @key ||= SecureRandom.hex(20)
  end

  def with_reporting_db(&_block)
    db = ReportingDB::Connection.new(reporting_database, timezone)

    yield db

    db.close
  ensure
    db&.close
  end
end
