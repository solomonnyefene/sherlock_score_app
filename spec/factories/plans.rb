# == Schema Information
#
# Table name: plans
#
#  id          :bigint           not null, primary key
#  name        :string(255)
#  created_at  :datetime         not null
#  updated_at  :datetime         not null
#  live_at     :datetime
#  description :text(65535)
#
FactoryBot.define do
  factory :plan do
    name { "Test Plan" }
    live_at { 1.day.ago }
  end
end
