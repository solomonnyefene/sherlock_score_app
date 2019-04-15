FactoryBot.define do
  factory :alert do
    product
    name { 'Segment alert' }
    type { 'segment' }
    channel { 'slack' }
    slack_channel_id { '12345' }
    frequency { 'realtime' }
    scope { 'user' }
    live { false }
  end
end
