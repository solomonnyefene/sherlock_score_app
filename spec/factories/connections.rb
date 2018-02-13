FactoryBot.define do
  factory :connection do
    product
    default_segment 1
    config ''
    active false
    integration 'kissmetrics'
    user
  end
end
