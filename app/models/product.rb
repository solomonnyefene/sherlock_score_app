class Product < ApplicationRecord
  belongs_to :account
  has_many :scores
  has_many :connections

  validates :account_id, presence: true
  validates :km_product_id, presence: true
  validates :km_auth_token, presence: true

  def to_logfmt
    "product_id=#{id} km_product_id=#{km_product_id}"
  end
end
