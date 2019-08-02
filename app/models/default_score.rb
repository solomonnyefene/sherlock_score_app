class DefaultScore < ApplicationRecord
  belongs_to :score
  belongs_to :user

  validates :score, presence: true
  validates :user, presence: true
end
