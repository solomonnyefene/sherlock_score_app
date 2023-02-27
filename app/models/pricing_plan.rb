# frozen_string_literal: true

# == Schema Information
#
# Table name: pricing_plans
#
#  id              :bigint           not null, primary key
#  plan_id         :bigint
#  amount_in_cents :integer
#  interval        :string(255)
#  stripe_plan_id  :string(255)
#  created_at      :datetime         not null
#  updated_at      :datetime         not null
#
# Public: A way of caching information about the price of a plan.
#
#         This allows us to have a single plan that has multiple pricing
#         structures, eg. annual or monthly.
class PricingPlan < ApplicationRecord
  belongs_to :plan
  has_many :plan_licenses, dependent: :destroy
  has_many :subscription_items, dependent: :nullify
  has_many :subscriptions, through: :subscription_items

  validates :amount_in_cents, presence: true

  validates :interval,
            inclusion: {
              in: %w[year month overage],
              message: 'must be one of year, month or overage'
            },
            presence: true,
            uniqueness: { case_sensitive: false, scope: :plan_id }

  validates :stripe_plan_id, presence: true, uniqueness: { case_sensitive: false }

  delegate :description, :name, to: :plan

  scope :live, -> { includes(:plan).where.not(plans: { live_at: nil }) }
  scope :annual, -> { where(interval: 'year').includes(plan: :plan_limits) }
  scope :monthly, -> { where(interval: 'month').includes(plan: :plan_limits) }

  def amount
    @amount ||= amount_in_cents / 100
  end
end
