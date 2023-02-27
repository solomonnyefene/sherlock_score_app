# == Schema Information
#
# Table name: account_limits
#
#  id                  :bigint           not null, primary key
#  account_id          :bigint           not null
#  mtu                 :integer
#  seats               :integer
#  actions             :integer
#  segments            :integer
#  scores              :integer
#  premium_actions     :boolean          default(FALSE)
#  stories             :boolean          default(FALSE)
#  created_at          :datetime         not null
#  updated_at          :datetime         not null
#  premium_connections :boolean
#
FactoryBot.define do
  factory :account_limit do
    account
    actions { 5 }
    mtu { 5 }
    scores { 2 }
    seats { 3 }
    segments { 5 }
  end
end
