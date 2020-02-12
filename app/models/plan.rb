# frozen_string_literal: true

# Public: A top level record of a plan, with an association to allow for
#         different pricing structures.
class Plan < ApplicationRecord
  has_many :pricing_plans, dependent: :destroy
  has_many :plan_limits, dependent: :destroy

  validates :name, presence: true, uniqueness: { case_sensitive: true }

  def live?
    live_at.present?
  end
end
