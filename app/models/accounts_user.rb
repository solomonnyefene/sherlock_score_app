class AccountsUser < ApplicationRecord
  enum role: [ :owner, :member ]

  belongs_to :account
  belongs_to :user

  validates :user_id, presence: true
  validates :account_id, presence: true
  validates :role, presence: true
  validate :account_limit?, on: :create

  private

  delegate :account_limit, to: :account

  def account_limit?
    errors.add(:limit, 'has been reached. Please upgrade your plan') if
      account && account_limit && account.users.count >= account_limit.seats
  end
end
