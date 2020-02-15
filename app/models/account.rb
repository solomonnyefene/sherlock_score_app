class Account < ApplicationRecord
  has_many :accounts_users
  has_many :users, through: :accounts_users
  has_many :products
  has_one :account_limit
  has_one :subscription

  validates :km_account_id, presence: true

  scope :active, lambda {
    includes(:subscription)
      .where(subscriptions: { status: :trialing })
      .where('subscriptions.trial_end > ?', Time.zone.now)
      .or(includes(:subscription).where(subscriptions: { status: :active }))
  }

  scope :no_data, -> { where(received_data: false) }

  TRACKING_STATUSES = {
    active: :paid,
    canceled: :cancelled
  }.freeze

  def flipper_id
    "Account:#{id}"
  end

  def tracking_status
    TRACKING_STATUSES[subscription&.status&.to_sym] || :trial
  end

  def owner
    User.owner_of_account(id)
  end
end
