class Connection < ApplicationRecord
  belongs_to :product

  validates :provider, presence: true
  validates :product_id, presence: true
  validates :user_id, presence: true
  validates :active, presence: true
end
