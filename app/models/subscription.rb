class Subscription < ApplicationRecord
  VALID_STATUSES = %w[trialing active past_due canceled unpaid].freeze

  belongs_to :account

  validates :account_id, presence: true
  validates :name, presence: true
  validates :status, inclusion: { in: VALID_STATUSES }

  def on_trial?
    status == 'trialing'
  end

  def trial_ended?
    trial_end < Time.current
  end

  def paywalled?
    on_trial? && trial_ended?
  end
end
