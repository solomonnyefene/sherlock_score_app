# == Schema Information
#
# Table name: activations
#
#  id       :bigint           not null, primary key
#  score_id :bigint
#  scope    :string(255)      not null
#  steps    :json
#  intro    :json
#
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
