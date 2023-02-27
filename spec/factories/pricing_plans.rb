# frozen_string_literal: true

# == Schema Information
#
# Table name: pricing_plans
#
#  id              :bigint           not null, primary key
#  plan_id         :bigint
#  amount_in_cents :integer
#  interval        :string(255)
#  stripe_plan_id  :string(255)
#  created_at      :datetime         not null
#  updated_at      :datetime         not null
#
FactoryBot.define do
  factory :pricing_plan do
    plan
    sequence(:stripe_plan_id) { |n| "stripe_plan_id_#{n}" }
    interval { 'month' }
    amount_in_cents { 100_00 }
  end
end
