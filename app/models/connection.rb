class Connection < ApplicationRecord
  belongs_to :product

  validates :source, presence: true
  validates :source_version, presence: true
  validates :product_id, presence: true
  validates :active, presence: true
end
