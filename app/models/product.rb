class Product < ApplicationRecord
  DEFAULT_DISPLAY_TRAIT = 'name'

  GROUP_SCOPE_TRAIT = 'group id'

  GROUP_SCOPE = 'group'
  USER_SCOPE = 'user'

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

  def display_trait
    account_display_name_mapping || DEFAULT_DISPLAY_TRAIT
  end

  def display_trait_scope
    account_id_mapping === GROUP_SCOPE_TRAIT ? GROUP_SCOPE : USER_SCOPE
  end
end
