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
# Public: A model of the feature limits associated with a plan.
#
#         Each top-level plan (ie. Basic, Pro) has an associated
#         `PlanLimit`. This provides details of what features are
#         accessible on that plan.
#
#         Each feature is either an Integer (ie. number of scores)
#         or a Boolean (ie. premium_actions).
#
#         This gets passed to the front-end via the initial data
#         load so that it can be used to determine the UI to render.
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
