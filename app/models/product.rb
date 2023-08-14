# == Schema Information
#
# Table name: products
#
#  id                           :bigint           not null, primary key
#  account_id                   :bigint           not null
#  created_at                   :datetime         not null
#  updated_at                   :datetime         not null
#  reporting_database           :string(255)
#  km_key                       :string(255)
#  timezone                     :string(255)      default("UTC"), not null
#  name                         :string(255)
#  account_id_mapping           :string(255)
#  account_display_name_mapping :string(255)
#  owner_name_trait             :string(255)      default("owner_name")
#  owner_email_trait            :string(255)      default("owner_email")
#  set_owner_manually           :boolean          default(FALSE)
#  apply_account_owner          :boolean          default(FALSE)
#  prev_owner_name_trait        :string(255)
#  prev_owner_email_trait       :string(255)
#
class Product < ApplicationRecord
  DISPLAY_TRAIT_FALLBACKS = ["name", "account name", "company name"].freeze
  GROUP_SCOPE = "group".freeze
  GROUP_SCOPE_TRAIT = "group id".freeze
  # Provides a nonsense value so queries return nothing but do not fail
  NO_TRAIT = "name".freeze
  USER_SCOPE = "user".freeze

  audited

  belongs_to :account
  has_many :alerts, dependent: :destroy
  has_many :connection_authorizations, dependent: :destroy
  has_many :connections, dependent: :destroy
  has_many :scores, dependent: :destroy
  has_many :segments, dependent: :destroy
  delegate :users, to: :account
  validates :account_id, presence: true
  validates :km_key, presence: true
  validates :reporting_database, presence: true
  validates :timezone, presence: true, timezone: true
  after_save :add_custom_owner_traits
  before_validation :set_custom_owner_traits
  delegate :subscription,  to: :account, allow_nil: true

  scope :active, lambda {
    includes(account: :subscription)
      .where(subscriptions: { status: :trialing })
      .where("subscriptions.trial_end > ?", Time.zone.now)
      .or(includes(account: :subscription)
        .where(subscriptions: { status: :active }))
  }
  scope :inactive, lambda { where.not(id: Product.active) }

  scope :with_connection, lambda { |integration|
    includes(:connections, :connection_authorizations)
      .where(connections: { active: true, integration: integration })
  }

  def api_key
    km_key
  end

  def display_trait
    reporting_db_state[:display_trait]
  end

  def display_trait_scope
    reporting_db_state[:display_trait_scope]
  end

  def has_data?
    reporting_db_state[:has_data]
  end

  def id_trait
    reporting_db_state[:id_trait]
  end

  def query(use_replica: true, &_block)
    raise ArgumentError, "No block was given" unless block_given?

    query_connection do |connection|
      yield ::Query::Factory.new(
              connection,
              activation_factory: ActivationFactory.new(self),
              name_trait: display_trait,
              name_trait_scope: display_trait_scope,
              owner_email_trait: owner_email_trait,
              owner_name_trait: owner_name_trait,
              timezone: timezone,
            )
    end
  end

  def query_connection(use_replica: true, &block)
    raise ArgumentError, "No block was given" unless block_given?
    ::Query::Connection.open(reporting_database, use_replica: use_replica, &block)
  end

  def flipper_id
    "Product:#{id}"
  end

  def clear_db(user)
    return "Unauthorized" if !user.admin
    clear_reporting_database
  end

  def admin_url
    return "#{ENV["APP_ROOT"]}/admin/products/#{self.id}"
  end

  def product_name
    "Product ##{self.account.id} (#{self.account.products&.first&.name || self.account.owner&.company || "?"})"
  end

  def set_custom_owner_traits
    if self.set_owner_manually_changed? == true && self.set_owner_manually == true
      self[:prev_owner_email_trait] = self[:owner_email_trait]
      self[:prev_owner_name_trait] = self[:owner_email_trait]
      self[:owner_email_trait] = "owner_email_sherlock"
      self[:owner_name_trait] =  "owner_sherlock"
    elsif  self.set_owner_manually_changed? == true && self.set_owner_manually == false
      self[:prev_owner_email_trait] =  self[:owner_email_trait]
      self[:prev_owner_name_trait] = self[:owner_name_trait]
    else
    end
  end

  def drop_reporting_database
    return unless ["trial_expired", "cancelled"].include? self.subscription.current_status.to_s
    database = self.reporting_database
    return if database.nil?
    ReportingDatabaseFactory.drop(database)
    self.scores.delete_all
    self.alerts.each do |al|
      al.target.delete
      al.action_histories.delete_all
      al.delete
    end
    return true
  end

  def group_first_user(group_id)
    self.query do |q|
      u = q.users(
          group_id: group_id,
          order_by: :first_seen,
          desc: false,
          limit: 1,
          include: {
            id: true,
            first_seen: true }
          )
      first_user_id = u.first["id"] if u.first.present?
      return first_user_id

    end
  end
  def update_first_signed_up_user
    self.query do |q|
        q.groups.each do |g|
           user_id = group_first_user(g["id"])
           q.misc.set_first_user(group_id: g["id"], user_id: user_id) if user_id.present?

         end
      end
  end
  private

    def reporting_db_state
      @reporting_db_state ||= query_connection do |connection|
        # note: we avoid using the above query() helper since it injects display_trait
        # which is determined below
        query = ::Query::Factory.new(connection, timezone: timezone)

        has_group_traits = query.traits(scope: :group, limit: 1).any?

        id_trait = if !account_id_mapping.nil?
          account_id_mapping
          elsif has_group_traits
            GROUP_SCOPE_TRAIT
          else
            NO_TRAIT
        end

        display_trait = if has_group_traits
          account_display_name_mapping || DISPLAY_TRAIT_FALLBACKS.find do |trait|
            query.traits(scope: :group, name: trait, limit: 1).any?
          end
          else
            account_display_name_mapping
        end

        display_trait_scope = if account_id_mapping == GROUP_SCOPE_TRAIT
          GROUP_SCOPE
          elsif has_group_traits && query.traits(scope: :group, name: display_trait, limit: 1).any?
            GROUP_SCOPE
          else
            USER_SCOPE
        end

        {
          display_trait: display_trait || NO_TRAIT,
          display_trait_scope: display_trait_scope,
          has_data: has_group_traits || query.misc.has_data?,
          id_trait: id_trait,
        }
      end
    end

    def add_custom_owner_traits
      begin
        self.query do |query|
          query.misc.add_custom_owner_traits
        end
      rescue StandardError
      end
    end

    def clear_reporting_database
      database = self.reporting_database
      return if database.nil?
      @connection = Mysql2::Client.new(
        connect_timeout: 10000,
        database: database,
        flags: Mysql2::Client::FOUND_ROWS | Mysql2::Client::MULTI_STATEMENTS,
        host: ENV["CLEARDB_HOST"],
        password: ENV["CLEARDB_PASSWORD"],
        port: ENV["CLEARDB_PORT"],
        read_timeout: 100000,
        reconnect: true,
        username: ENV["CLEARDB_USERNAME"],
        write_timeout: 100000,
      )
      sql = "SELECT Concat('TRUNCATE TABLE ',table_schema,'.',TABLE_NAME, ';') FROM INFORMATION_SCHEMA.TABLES where  table_schema  =  ('#{database}');"
      result = @connection.query(sql)
      result.each do |res, val|
        str = res.values[0]
        next if str["#{database}.config"]
        result = @connection.query(str)
      end
      self.scores.delete_all
      self.alerts.each do |al|
        al.target.delete
        al.action_histories.delete_all
        al.delete
      end
      return true
    end
end
