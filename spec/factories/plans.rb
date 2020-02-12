FactoryBot.define do
  factory :plan do
    name { "Test Plan" }
    live_at { 1.day.ago }
  end
end
