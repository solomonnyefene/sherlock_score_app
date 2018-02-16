class Product < ApplicationRecord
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
end
