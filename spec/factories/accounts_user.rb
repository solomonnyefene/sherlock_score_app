FactoryBot.define do
  factory :accounts_user do
    account
    user
    role { 'owner' }
  end
end
