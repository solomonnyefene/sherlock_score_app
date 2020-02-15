# Public: Serves as a cache of the plan limits and licenses.
#
#         We want a way of overriding plan limits at account level.
#         This object contains a cache of the limits taken from the
#         currently subscribed plan and allows us to modify them if
#         necessary.
#
#         It's not connected to the billing code and exists for the UI.
#
#         If you modify a plan license limit, ie. MTU or Seats, then
#         you also need to apply a coupon on Stripe to ensure the account
#         doesn't get billed for them.
class AccountLimit < ApplicationRecord
  belongs_to :account

  validates :actions, presence: true
  validates :mtu, presence: true
  validates :scores, presence: true
  validates :seats, presence: true
  validates :segments, presence: true
end
