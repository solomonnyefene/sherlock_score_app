FactoryBot.define do
  factory :subscription do
    account
    status 'trialing'
    trial_end 30.days.from_now
    stripe_card_id nil
    stripe_customer_id nil
    stripe_subscription_id nil
    stripe_plan_id 'watson_monthly'
    stripe_subscription_item_id nil
  end
end
