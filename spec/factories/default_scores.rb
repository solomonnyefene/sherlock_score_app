# == Schema Information
#
# Table name: default_scores
#
#  id         :bigint           not null, primary key
#  score_id   :bigint
#  user_id    :bigint
#  created_at :datetime         not null
#  updated_at :datetime         not null
#
FactoryBot.define do
  factory :default_score do
    score
    user
  end
end
