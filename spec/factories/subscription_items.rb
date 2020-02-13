FactoryBot.define do
  factory :subscription_item do
    stripe_id { "sub_123" }
    subscription
    pricing_plan { nil }
    plan_license { nil }
  end
end
