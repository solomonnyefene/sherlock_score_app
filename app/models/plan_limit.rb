class PlanLimit < ApplicationRecord
  enum name: %i[
    alerts
    mtu
    scores
    segments
    manager
    premium_actions
    stories
    actions
  ]

  belongs_to :plan

  validates :name, presence: true, uniqueness: { scope: :plan }
  validates :plan, presence: true
  validates :value, presence: true
end
