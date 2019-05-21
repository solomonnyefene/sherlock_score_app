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
    let!(:pricing_plan) { create :pricing_plan }
    let(:user) { create(:user, :registered) }

    before do
      sign_in(user)
      get "/app/plans"
    end

    it 'returns a list of all available plans' do
      expect(json[:monthly].size).to eq(1)
    end

    it 'returns the name for each plan' do
      expect(json[:monthly][0][:name]).to eq(pricing_plan.plan.name)
    end

    it 'returns the cost for each plan' do
      expect(json[:monthly][0][:cost]).to eq(pricing_plan.amount)
    end

    it 'returns the period for each plan' do
      expect(json[:monthly][0][:period]).to eq(pricing_plan.interval)
    end

    it 'returns the stripe plan ID for each plan' do
      expect(json[:monthly][0][:stripe_plan_id]).to eq(pricing_plan.stripe_plan_id)
    end
  end
end
