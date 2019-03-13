FactoryBot.define do
  factory :alert do
    product
    score
    name 'Segment alert'
    type 'segment'
    channel 'slack'
    frequency 'realtime'
    scope 'user'
    live false
  end
end
