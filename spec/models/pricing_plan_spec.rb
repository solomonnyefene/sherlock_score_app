# frozen_string_literal: true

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

    it 'must be an Integer' do
      pricing_plan.amount_in_cents = 'abc'
      pricing_plan.valid?
      expect(pricing_plan.errors[:amount_in_cents]).to include('must be an Integer')
    end
  end

  describe '#interval' do
    it "can't be blank" do
      pricing_plan.interval = nil
      pricing_plan.valid?
      expect(pricing_plan.errors[:interval]).to include("can't be blank")
    end

    it 'must be one of annual, monthly or overage' do
      pricing_plan.interval = 'not_allowed'
      pricing_plan.valid?
      expect(pricing_plan.errors[:interval])
        .to include('must be one of annual, monthly or overage')

      %w[monthly annual overage].each do |value|
        pricing_plan.interval = value
        expect(pricing_plan).to be_valid
      end
    end
  end
end
