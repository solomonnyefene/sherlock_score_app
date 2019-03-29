FactoryBot.define do
  factory :connection_authorization do
    product
    user
    credentials { {} }
    integration { 'slack' }
  end
end
