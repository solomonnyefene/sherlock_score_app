FactoryBot.define do
  factory :segment do
    product
    score
    created_by_user { create(:user) }
    name 'My Custom Segment'
    filter_definition do
      {
        type: 'and',
        operands: [
          {
            type: 'event',
            event: 1
          }
        ]
      }
    end
  end
end
