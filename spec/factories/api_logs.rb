FactoryBot.define do
  factory :api_log do
    channel { "MyString" }
    payload { "MyText" }
    score_id { 1 }
    account_id { 1 }
  end
end
