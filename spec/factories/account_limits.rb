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
