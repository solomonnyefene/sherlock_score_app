# frozen_string_literal: true

# == Schema Information
#
# Table name: plans
#
#  id          :bigint           not null, primary key
#  name        :string(255)
#  created_at  :datetime         not null
#  updated_at  :datetime         not null
#  live_at     :datetime
#  description :text(65535)
#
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
