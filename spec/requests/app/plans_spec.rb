require 'rails_helper'

RSpec.describe 'GET /app/plans' do
  let(:json) { Oj.load(response.body, symbol_keys: true) }

  context 'when un-authenticated' do
    it 'returns a 401 error' do
      get "/app/plans"

      expect(response.status).to eq(401)
    end
  end

  context 'when authenticated' do
    let!(:limits) { create :plan_limit, plan: pricing_plan.plan }
    let!(:pricing_plan) { create :pricing_plan }
    let(:user) { create(:user, :registered) }

    before do
      sign_in(user)
      user.accounts.first.subscription.update(pricing_plan: pricing_plan)
      get "/app/plans"
    end

    it 'returns a list of all available plans' do
      expect(json[:monthly].size).to eq(1)
    end

    it 'returns the name for each plan' do
      expect(json[:monthly][0][:name]).to eq(pricing_plan.plan.name)
    end

    it 'returns the cost for each plan' do
      expect(json[:monthly][0][:cost]).to eq("$#{pricing_plan.amount}")
    end

    it 'returns the period for each plan' do
      expect(json[:monthly][0][:interval]).to eq(pricing_plan.interval)
    end

    it 'returns the ID for each plan' do
      expect(json[:monthly][0][:id]).to eq(pricing_plan.id)
    end

    it 'returns the current plan boolean' do
      expect(json[:monthly][0][:current_plan]).to eq(true)
    end

    it 'returns the limits of the plan' do
      expect(json[:monthly][0][:features]).to include('1 Active Action')
    end

    describe 'with an unlimited limit' do
      let!(:unlimited) { create :plan_limit, name: :segments, value: 0, plan: pricing_plan.plan }

      before do
        get "/app/plans"
      end

      it 'returns the unlimited limit' do
        expect(json[:monthly][0][:features]).to include('Unlimited Active Segments')
      end
    end

    describe 'with a 1000 MTU limit' do
      let!(:mtus) { create :plan_limit, name: :mtu, value: 1_000, plan: pricing_plan.plan }

      before do
        get "/app/plans"
      end

      it 'returns a delimited count' do
        expect(json[:monthly][0][:features]).to include('1,000 Monthly Tracked Users')
      end
    end
  end
end
