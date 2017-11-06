FactoryBot.define do
  sequence :email do |number|
    "test-#{number}@example.com"
  end
end
