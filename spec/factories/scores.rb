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
        lookback: 604_800_000
      }
    end
  end
end
