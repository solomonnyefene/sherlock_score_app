# frozen_string_literal: true

# Public: A way of caching information about the price of a plan.
#
#         This allows us to have a single plan that has multiple pricing
#         structures, eg. annual or monthly.
class PricingPlan < ApplicationRecord
  belongs_to :plan

  validates :amount_in_cents,
            format: { with: /\d+/, message: 'must be an Integer' },
            presence: true

  validates :interval,
            inclusion: {
              in: %w[annual monthly overage],
              message: 'must be one of annual, monthly or overage'
            },
            presence: true
end
