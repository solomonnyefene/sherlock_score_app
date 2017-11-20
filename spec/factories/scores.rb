FactoryBot.define do
  factory :score do
    product
    config do
      {
        event_weights: [
          {
            filter: {
              type: 'event',
              event: 'visited site'
            },
            weight: 1
          }
        ],
        lookback: 123_456_7
      }
    end
  end
end
