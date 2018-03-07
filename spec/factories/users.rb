FactoryBot.define do
  factory :user do
    email
    password 'password123'

    trait :registered do
      after :create do |user|
        account = create(:account)
        create(:subscription, account: account)
        create(:accounts_user, account: account, user: user)
        create(:product, account: account)
      end
    end
  end
end
