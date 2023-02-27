# == Schema Information
#
# Table name: subscriptions
#
#  id                          :bigint           not null, primary key
#  account_id                  :bigint           not null
#  status                      :string(255)      not null
#  trial_end                   :datetime
#  last_four                   :string(255)
#  stripe_card_id              :string(255)
#  stripe_customer_id          :string(255)
#  stripe_subscription_id      :string(255)
#  stripe_subscription_item_id :string(255)
#  stripe_plan_id              :string(255)
#  pricing_plan_id             :bigint
#
class Subscription < ApplicationRecord
  VALID_STATUSES = %w[trialing active past_due canceled unpaid].freeze

  belongs_to :account
  belongs_to :pricing_plan, optional: true
  has_many :subscription_items, dependent: :destroy

  validates :account_id, presence: true
  validates :status, inclusion: { in: VALID_STATUSES }

  scope :active, -> { where(status: :active) }

  READABLE_STATUSES = {
    active: :paid,
    canceled: :cancelled
  }.freeze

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

  def current_status
    return :trial_expired if paywalled?

    READABLE_STATUSES[status&.to_sym] || :trial
  end
end
