class PlanLimit < ApplicationRecord
  enum name: %i[alerts mtu scores segments]

  belongs_to :plan

  validates :plan, presence: true
  validates :name, presence: true, uniqueness: { scope: :plan }
  validates :value, presence: true
end
