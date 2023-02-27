# == Schema Information
#
# Table name: plan_licenses
#
#  id                  :bigint           not null, primary key
#  pricing_plan_id     :bigint           not null
#  threshold           :integer
#  name                :string(255)
#  stripe_plan_id      :string(255)
#  unit_price_in_cents :string(255)
#  created_at          :datetime         not null
#  updated_at          :datetime         not null
#
# Public: Store the details of the licensed billing for a plan.
#
#         We want to place limits on our plans that allow us to
#         bill customers for extra usage, eg. seats.
#
#         A PlanLicense allows us to set a unit price, along with
#         an interval and a minimum threshold that is used to
#         model this.
#
#         eg. On our basic plan we allow up to 3 seats and then
#         charge $45/month for each seat used after that.
#
#         Stripe stores this as a subscription item, so we also
#         store the unique ID for that.
class PlanLicense < ApplicationRecord
  belongs_to :pricing_plan
  has_many :subscription_items, dependent: :nullify

  validates :name, presence: true
  validates :pricing_plan, presence: true
  validates :stripe_plan_id, presence: true, uniqueness: { case_sensitive: false }
  validates :threshold, presence: true
  validates :unit_price_in_cents, presence: true

  delegate :interval, to: :pricing_plan

  def unit_price
    @unit_price ||= unit_price_in_cents / 100
  end

  def quantity_for(account)
    plan = stripe_plan_id.match(/mau|seats/)
    return 1 unless plan
    case plan[0]
    when 'mau'
      account.products.first.query do |query|
        query.misc.count_all_users_within_lookback(lookback: 30) / 100
      end
    when 'seats'
      account.users.count
    else
      1
    end
  end
end
