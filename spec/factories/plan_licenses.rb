FactoryBot.define do
  factory :plan_license do
    stripe_plan_id { "plan_id" }
    name { "Seats" }
    unit_price_in_cents { 4500 }
    threshold { 3 }
    pricing_plan
  end
end
