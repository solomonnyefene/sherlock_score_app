# frozen_string_literal: true

# Public: A way of caching information about the price of a plan.
#
#         This allows us to have a single plan that has multiple pricing
#         structures, eg. annual or monthly.
class PricingPlan < ApplicationRecord
  belongs_to :plan
  has_many :plan_licenses, dependent: :destroy
  has_many :subscriptions, dependent: :nullify

  validates :amount_in_cents,
            presence: true,
            uniqueness: { scope: :interval }

  validates :interval,
            inclusion: {
              in: %w[year month overage],
              message: 'must be one of year, month or overage'
            },
            presence: true

  validates :stripe_plan_id, presence: true, uniqueness: { case_sensitive: true }

  scope :live, -> { includes(:plan).where.not(plans: { live_at: nil }) }
  scope :annual, -> { where(interval: 'year').includes(plan: :plan_limits) }
  scope :monthly, -> { where(interval: 'month').includes(plan: :plan_limits) }

  def amount
    @amount ||= amount_in_cents / 100
  end
end
