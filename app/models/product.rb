class Product < ApplicationRecord
  DISPLAY_TRAIT_FALLBACKS = ['name', 'account name', 'company name'].freeze
  GROUP_SCOPE_TRAIT = 'group id'.freeze
  GROUP_SCOPE = 'group'.freeze
  USER_SCOPE = 'user'.freeze

  # Provides a nonsense value so queries return nothing but do not fail
  NO_TRAIT = 'name'.freeze

  belongs_to :account
  has_many :scores
  has_many :connection_authorizations
  has_many :connections
  has_many :segments

  validates :account_id, presence: true
  validates :km_product_id, presence: true
  validates :km_auth_token, presence: true
  validates :reporting_database, presence: true
  validates :km_key, presence: true
  validates :timezone, presence: true

  scope :active, -> {
    joins(account: :subscription).where(subscriptions: { status: :active })
  }

  def display_trait
    set_trait = with_reporting_db do |db|
      if db.has_group_traits?
        account_display_name_mapping || DISPLAY_TRAIT_FALLBACKS.find do |trait|
          db.group_trait_exists?(trait)
        end
      else
        account_display_name_mapping
      end
    end

    set_trait || NO_TRAIT
  end

  def id_trait
    with_reporting_db do |db|
      db.has_group_traits? ? GROUP_SCOPE_TRAIT : (account_id_mapping || NO_TRAIT)
    end
  end

  def display_trait_scope
    return GROUP_SCOPE if account_id_mapping == GROUP_SCOPE_TRAIT

    with_reporting_db do |db|
      db.has_group_traits? ? GROUP_SCOPE : USER_SCOPE
    end
  end

  private

  def with_reporting_db(&_block)
    db = ReportingDB::Connection.new(reporting_database, timezone)

    begin
      yield db
    ensure
      db.close
    end
  end
end
