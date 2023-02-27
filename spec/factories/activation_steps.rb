# == Schema Information
#
# Table name: activation_steps
#
#  id            :bigint           not null, primary key
#  filter        :json
#  activation_id :bigint           not null
#  description   :json
#  created_at    :datetime         not null
#  updated_at    :datetime         not null
#  active_at     :datetime
#
FactoryBot.define do
  factory :activation_step do
    filter { { event: :login, type: :event } }
    activation
    description { nil }
  end
end
