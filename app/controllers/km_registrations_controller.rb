class KmRegistrationsController < AuthenticatedController
  UNABLE_TO_REGISTER = "We're experiencing some technical difficulties and are unable to create new accounts at this time.  We apologize for any inconvenience and ask that you please try again later.".freeze

  rescue_from ActiveRecord::RecordNotSaved, with: :unable_to_register
  rescue_from ActiveRecord::RecordInvalid, with: :unable_to_register

  def new; end

  def create
    account = current_user.accounts.create(account_params)
    account.products.create(product_params)
    Subscription.create(account: account, **subscription_params)

    if ReportingDB.load_schema_for(product_params[:km_key]) && insert_timezone!
      redirect_to '/connect-segment'
    else
      unable_to_register
    end
  end

  private

  def timezone
    params.require(:timezone)
  end

  def unable_to_register
    redirect_to new_km_registration_path, notice: UNABLE_TO_REGISTER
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
      timezone: timezone,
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

  def insert_timezone!
    with_reporting_db do |db|
      db.query(%[
        INSERT INTO config (timezone, lowercase_identifiers)
        VALUES (?, 1)
      ].squish, timezone)
    end

    true
  rescue Mysql2::Error => e
    logger.error("Error injecting reporting db timezone on account creation: #{e.message}")
    false
  end

  def with_reporting_db(&_block)
    db = ReportingDB::Connection.new(reporting_database, timezone)

    yield db

    db.close
  ensure
    db&.close
  end
end
