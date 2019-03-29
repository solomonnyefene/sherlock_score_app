FactoryBot.define do
  factory :activation do
    score
    scope { 'user' }
    steps do
      [
        {
          type: 'event',
          event: 'visited site'
        }
      ]
    end
  end
end
