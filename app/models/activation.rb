class Activation < ApplicationRecord
  VALID_SCOPES = %w[user account].freeze

  belongs_to :score

  delegate :product, to: :score
  delegate :account, to: :product

  validates :score_id, presence: true
  validates :scope, presence: true, inclusion: { in: VALID_SCOPES }
  validates :steps, presence: true
end
