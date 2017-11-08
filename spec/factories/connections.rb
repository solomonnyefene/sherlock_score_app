FactoryBot.define do
  factory :connection do
    source "MyString"
    source_version "9.99"
    product_id 1
    monitored_segment_count 1
    config ""
    credentials ""
    active false
  end
end
