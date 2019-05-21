# frozen_string_literal: true

FactoryBot.define do
  factory :pricing_plan do
    plan
    stripe_plan_id { 'stripe_plan_id' }
    interval { 'month' }
    amount_in_cents { 100_00 }
  end
end
