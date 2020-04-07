FactoryBot.define do
  factory :activation_step do
    filter { { event: :login, type: :event } }
    activation
    description { nil }
  end
end
