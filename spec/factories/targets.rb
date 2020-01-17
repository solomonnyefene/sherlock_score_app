FactoryBot.define do
  factory :target do
    name { :slack }
    detail { { channel_id: 1 } }
    alert
  end
end
