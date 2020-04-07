class ActivationStep < ApplicationRecord
  belongs_to :activation

  validates :filter, presence: true
  validates :activation_id, presence: true
end
