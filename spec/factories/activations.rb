FactoryBot.define do
  factory :activation do
    score
    scope 'user'
    steps_json do
      [
        {
          type: 'event',
          event: 'visited site'
        }
      ]
    end
  end
end
