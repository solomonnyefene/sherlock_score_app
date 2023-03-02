# == Schema Information
#
# Table name: subscription_items
#
#  id              :bigint           not null, primary key
#  stripe_id       :string(255)
#  stripe_plan_id  :string(255)
#  subscription_id :bigint           not null
#  pricing_plan_id :bigint
#  plan_license_id :bigint
#  created_at      :datetime         not null
#  updated_at      :datetime         not null
#
class SubscriptionItem < ApplicationRecord
  belongs_to :subscription
  belongs_to :pricing_plan, optional: true
  belongs_to :plan_license, optional: true
end
