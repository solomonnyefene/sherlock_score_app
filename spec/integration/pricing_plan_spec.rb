require 'rails_helper'

RSpec.describe PricingPlan do
  let!(:plan) { create(:plan, name: 'test') }
  let!(:annual) { create(:pricing_plan, interval: 'year', plan: plan) }
  let!(:monthly) { create(:pricing_plan, interval: 'month', plan: plan) }

  describe '.annual' do
    it 'only returns annual plans' do
      expect(PricingPlan.annual.count).to eq(1)
    end
  end

  describe '.monthly' do
    it 'only returns monthly plans' do
      expect(PricingPlan.monthly.count).to eq(1)
    end
  end
end
