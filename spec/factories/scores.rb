FactoryBot.define do
  factory :score do
    product
    lookback 7 # 1, 7, or 30 days
    config do  # deprecated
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
