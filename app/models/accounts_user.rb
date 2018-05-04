class AccountsUser < ApplicationRecord
  enum role: [ :owner, :member ]

  belongs_to :account
  belongs_to :user

  validates :user_id, presence: true
  validates :account_id, presence: true
  validates :role, presence: true
end
