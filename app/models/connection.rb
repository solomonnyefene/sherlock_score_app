class Connection < ApplicationRecord
  belongs_to :product
  belongs_to :user

  has_many :connection_configs

  validates :provider, presence: true
  validates :product, presence: true
  validates :user, presence: true
end
