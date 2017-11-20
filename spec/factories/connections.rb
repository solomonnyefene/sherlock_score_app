FactoryBot.define do
  factory :connection do
    product
    monitored_segment_count 1
    config ''
    credentials ''
    active false
    provider 'kissmetrics'
    user
  end
end
