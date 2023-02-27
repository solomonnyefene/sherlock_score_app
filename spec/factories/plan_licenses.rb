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
FactoryBot.define do
  factory :plan_license do
    stripe_plan_id { "plan_id" }
    name { "Seats" }
    unit_price_in_cents { 4500 }
    threshold { 3 }
    pricing_plan
  end
end
