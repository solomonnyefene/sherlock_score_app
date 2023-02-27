# frozen_string_literal: true

# == Schema Information
#
# Table name: pricing_plans
#
#  id              :bigint           not null, primary key
#  plan_id         :bigint
#  amount_in_cents :integer
#  interval        :string(255)
#  stripe_plan_id  :string(255)
#  created_at      :datetime         not null
#  updated_at      :datetime         not null
#
require 'rails_helper'

RSpec.describe PricingPlan, type: :model do
  let(:pricing_plan) { build(:pricing_plan) }

  it 'requires a Plan' do
    pricing_plan = PricingPlan.new
    pricing_plan.valid?
    expect(pricing_plan.errors[:plan]).to include('must exist')
  end

  describe '#amount_in_cents' do
    it "can't be blank" do
      pricing_plan = PricingPlan.new
      pricing_plan.valid?
      expect(pricing_plan.errors[:amount_in_cents]).to include("can't be blank")
    end

  end

  describe '#amount' do
    it 'converts amount_in_cents to dollars' do
      pricing_plan.amount_in_cents = 100_00
      expect(pricing_plan.amount).to eq(100)
    end
  end

  describe '#interval' do
    it "can't be blank" do
      pricing_plan.interval = nil
      pricing_plan.valid?
      expect(pricing_plan.errors[:interval]).to include("can't be blank")
    end

    it 'must be one of year, month or overage' do
      pricing_plan.interval = 'not_allowed'
      pricing_plan.valid?
      expect(pricing_plan.errors[:interval])
        .to include('must be one of year, month or overage')

      %w[month year overage].each do |value|
        pricing_plan.interval = value
        expect(pricing_plan).to be_valid
      end
    end
  end

  it { should validate_uniqueness_of(:interval).scoped_to(:plan_id).case_insensitive }
  it { should validate_presence_of :stripe_plan_id }
  it { should validate_uniqueness_of(:stripe_plan_id).case_insensitive }
end
