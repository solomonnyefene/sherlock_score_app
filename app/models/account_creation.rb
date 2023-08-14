# Public: Manages the process of creating a new account and product.
class AccountCreation
  def initialize(user)
    self.user = user
  end

  # Public: Create all of the associations we need for a valid account.
  #
  #         An account needs an `AccountLimit` to hold the details of
  #         which features they can access and how much they can use them
  #         before needing to upgrade.
  #
  #         The product is a container for the scoring profiles and all
  #         the related data that goes with that.
  #
  #         A reporting database is required in order for us to receive
  #         data from the customer.
  #
  # Returns Product
  def call
    account_limits
    create_reporting_database if product.valid?
    product
  end

  private

    attr_accessor :user

    def account
      @account ||= user.accounts.create!
    end

    def account_limits
      account.create_account_limit(
        actions: 15,
        mtu: 100,
        premium_actions: 1,
        premium_connections: 1,
        scores: 5,
        seats: 7,
        segments: 10,
        stories: 0
      )
    end

    def create_reporting_database
      ReportingDatabaseFactory.create(reporting_database_name)
    end

    def key
      @key ||= SecureRandom.hex(20)
    end

    def product
      @product ||= account.products.create(
        account_display_name_mapping: "name",
        account_id_mapping: "group id",
        km_key: key,
        reporting_database: reporting_database_name
      )
    end

    def reporting_database_name
      @reporting_database_name ||= "sherlock_data_#{key}"
    end
end
