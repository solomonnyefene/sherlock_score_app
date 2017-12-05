class Connection < ApplicationRecord
  belongs_to :product
  belongs_to :user

  has_many :monitored_segments

  validates :provider, presence: true
  validates :product, presence: true
  validates :user, presence: true
end
