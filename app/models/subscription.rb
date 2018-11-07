class Subscription < ApplicationRecord
  VALID_STATUSES = %w[trialing active past_due canceled unpaid].freeze

  belongs_to :account

  validates :account_id, presence: true
  validates :status, inclusion: { in: VALID_STATUSES }

  scope :active, -> { where(status: :active) }

  def on_trial?
    status == 'trialing'
  end

  def cancelled?
    status == 'canceled'
  end

  def trial_ended?
    trial_end < Time.current
  end

  def paywalled?
    on_trial? && trial_ended?
  end

  def in_good_standing?
    !cancelled? && !paywalled?
  end

  def watson?
    ['watson_monthly', 'watson_annual'].include?(self.stripe_plan_id)
  end
end
