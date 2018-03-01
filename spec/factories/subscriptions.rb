FactoryBot.define do
  factory :subscription do
    account
    stripe_id '123abc'
    name 'Sherlock Billing Plan'
    status 'active'
    trial_end 30.days.ago
  end
end
