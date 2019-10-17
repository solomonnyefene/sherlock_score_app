require 'rails_helper'

RSpec.describe PlanLimit, type: :model do
  it { should belong_to(:plan) }
  it { should validate_presence_of :plan }
  it { should define_enum_for(:name).with_values(%i[alerts mtu scores segments]) }
  it { should validate_presence_of :name }

  it 'validates the name scoped by plan' do
    existing_limit = create :plan_limit
    limit = build :plan_limit, plan: existing_limit.plan
    limit.valid?
    expect(limit.errors[:name]).to include('has already been taken')
  end

  it { should validate_presence_of :value }
end
