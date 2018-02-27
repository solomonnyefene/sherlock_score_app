class Account < ApplicationRecord
  has_many :accounts_users
  has_many :users, through: :accounts_users
  has_many :products
  has_one :subscription

  validates :km_account_id, presence: true
end
