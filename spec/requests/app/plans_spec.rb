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
    let!(:plan) { create :plan }
    let(:user) { create(:user, :registered) }

    before do
      sign_in(user)
      get "/app/plans"
    end

    it 'returns a list of all available plans' do
      expect(json.size).to eq(1)
    end

    it 'returns the name for each plan' do
      expect(json[0][:name]).to eq(plan.name)
    end
  end
end
