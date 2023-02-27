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
require 'rails_helper'

RSpec.describe PlanLimit, type: :model do
  it { should belong_to(:plan) }
  it { should validate_presence_of :plan }
  it { should validate_presence_of :name }

  it 'validates the name scoped by plan' do
    existing_limit = create :plan_limit
    limit = build :plan_limit, plan: existing_limit.plan
    limit.valid?
    expect(limit.errors[:name]).to include('has already been taken')
  end

  it { should validate_presence_of :value }
end
