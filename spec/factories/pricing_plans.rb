# frozen_string_literal: true

FactoryBot.define do
  factory :pricing_plan do
    plan
    sequence(:stripe_plan_id) { |n| "stripe_plan_id_#{n}" }
    interval { 'month' }
    amount_in_cents { 100_00 }
  end
end
