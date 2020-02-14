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
