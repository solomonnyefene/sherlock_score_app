# == Schema Information
#
# Table name: plan_limits
#
#  id         :bigint           not null, primary key
#  name       :integer          default("alerts"), not null
#  value      :integer
#  plan_id    :bigint
#  created_at :datetime         not null
#  updated_at :datetime         not null
#
FactoryBot.define do
  factory :plan_limit do
    name { 0 }
    value { 1 }
    plan
  end
end
