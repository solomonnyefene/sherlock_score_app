require 'rails_helper'

RSpec.describe '/app/scores/:score_id/dashboard/' do
  let(:json) { Oj.load(response.body, symbol_keys: true) }
  let(:user) { create(:user, :registered) }
  let(:product) { user.products.first }
  let!(:score) do
    fixtures.event('visited site')
    create(:score, product: product)
  end

  context 'when signed in' do
    before do
      sign_in(user)
    end

    context 'index' do
      it 'renders' do
        get "/app/scores/#{score.id}/dashboard/summary"

        expect(json.keys).to include(*%i[
          average_score total_score count over_time top_users new_users top_accounts new_accounts active_users active_accounts red_hot_accounts ice_cold_accounts red_hot_users ice_cold_users
        ])
      end
    end
  end

  context 'when not signed in' do
    context 'summary' do
      it 'renders an error' do
        get "/app/scores/#{score.id}/dashboard/summary"

        expect(response.status).to eq(401)
      end
    end
  end
end
