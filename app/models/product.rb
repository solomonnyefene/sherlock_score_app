class Product < ApplicationRecord
  belongs_to :account

  validates :account_id, presence: true
  validates :km_product_id, presence: true
  validates :km_auth_token, presence: true
end
