class Product < ApplicationRecord
  DISPLAY_TRAIT_FALLBACKS = ['name', 'account name', 'company name'].freeze
  GROUP_SCOPE = 'group'.freeze
  GROUP_SCOPE_TRAIT = 'group id'.freeze
  # Provides a nonsense value so queries return nothing but do not fail
  NO_TRAIT = 'name'.freeze
  USER_SCOPE = 'user'.freeze

  belongs_to :account
  has_many :alerts, dependent: :destroy
  has_many :connection_authorizations, dependent: :destroy
  has_many :connections, dependent: :destroy
  has_many :scores, dependent: :destroy
  has_many :segments, dependent: :destroy

  validates :account_id, presence: true
  validates :km_auth_token, presence: true
  validates :km_key, presence: true
  validates :km_product_id, presence: true
  validates :reporting_database, presence: true
  validates :timezone, presence: true, timezone: true

  scope :active, lambda {
    includes(account: :subscription)
      .where(subscriptions: { status: :trialing })
      .where('subscriptions.trial_end > ?', Time.zone.now)
      .or(includes(account: :subscription)
            .where(subscriptions: { status: :active }))
  }

  scope :with_connection, lambda { |integration|
    includes(:connections, :connection_authorizations)
      .where(connections: { active: true, integration: integration })
  }

  def account_owner_name_trait
    reporting_db_state[:account_owner_name_trait]
  end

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

  def query(&_block)
    raise ArgumentError, 'No block was given' unless block_given?

    query_connection do |connection|
      yield ::Query::Factory.new(connection,
        account_owner_name_trait: account_owner_name_trait,
        name_trait: display_trait,
        name_trait_scope: display_trait_scope,
        timezone: timezone,
        activation_factory: ActivationFactory.new(self))
    end
  end

  def query_connection(&block)
    raise ArgumentError, 'No block was given' unless block_given?

    ::Query::Connection.open(reporting_database, &block)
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

      account_owner_name_trait = has_group_traits &&
                                   %w(account_owner_name hubspot_owner_name).find do |trait|
                                     query.traits(scope: :group, name: trait, limit: 1).any?
                                   end

      {
        account_owner_name_trait: account_owner_name_trait || 'account_owner_name',
        id_trait: id_trait,
        display_trait: display_trait || NO_TRAIT,
        display_trait_scope: display_trait_scope,
        has_data: has_group_traits || query.misc.has_data?
      }
    end
  end
end
