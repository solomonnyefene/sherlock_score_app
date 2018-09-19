class Account < ApplicationRecord
  has_many :accounts_users
  has_many :users, through: :accounts_users
  has_many :products
  has_one :subscription

  validates :km_account_id, presence: true

  TRACKING_STATUSES = {
    active: :paid,
    canceled: :cancelled
  }.freeze

  def tracking_status
    TRACKING_STATUSES[subscription&.status&.to_sym] || :trial
  end
end
