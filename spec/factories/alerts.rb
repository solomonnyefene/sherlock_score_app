FactoryBot.define do
  factory :alert do
    channel { 'slack' }
    filter_type { 'segment' }
    frequency { 'realtime' }
    live { false }
    name { 'Segment alert' }
    product
    scope { 'user' }
    slack_channel_id { '12345' }
  end
end
