# Public: This is a record of a subscription item on Stripe.
#
#         We need a way to track each plan associated to a subscription
#         in Stripe so that we can update them if the subscription changes.
class SubscriptionItem < ApplicationRecord
  belongs_to :subscription
  belongs_to :pricing_plan, optional: true
  belongs_to :plan_license, optional: true
end
