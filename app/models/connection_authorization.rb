class ConnectionAuthorization < ApplicationRecord
  belongs_to :product
  belongs_to :user

  has_many :connections

  validates :integration, presence: true
  validates :product, presence: true
  validates :user, presence: true
end
