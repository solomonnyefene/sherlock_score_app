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
#  cancelled_on                :datetime
#
FactoryBot.define do
  factory :subscription do
    account
    pricing_plan { nil }
    status { 'active' }
    trial_end { 30.days.ago }
    stripe_card_id { '123abc' }
    stripe_customer_id { '123abc' }
    stripe_subscription_id { '123abc' }
    stripe_plan_id { 'watson_monthly' }
    stripe_subscription_item_id { '123abc' }
  end
end
