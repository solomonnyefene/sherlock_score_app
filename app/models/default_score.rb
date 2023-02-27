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
class DefaultScore < ApplicationRecord
  belongs_to :score
  belongs_to :user

  validates :score, presence: true
  validates :user, presence: true
end
