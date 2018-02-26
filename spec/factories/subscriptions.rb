FactoryBot.define do
  factory :subscription do
    account
    stripe_id '123abc'
    name 'Sherlock Billing Plan'
    status 'trialing'
    trial_end 30.days.from_now
  end
end
