# == Schema Information
#
# Table name: plan_limits
#
#  id         :bigint           not null, primary key
#  name       :integer          default("alerts"), not null
#  value      :integer
#  plan_id    :bigint
#  created_at :datetime         not null
#  updated_at :datetime         not null
#
class PlanLimit < ApplicationRecord
  # Remember that this is an enum so the order is important.
  #
  # Don't modify the existing values. You can only add to this list
  # and remember to always add at the bottom.
  enum name: %i[
    alerts
    mtu
    scores
    segments
    manager
    premium_actions
    stories
    actions
    premium_connections
  ]

  belongs_to :plan

  validates :name, presence: true, uniqueness: { scope: :plan }
  validates :plan, presence: true
  validates :value, presence: true
end
