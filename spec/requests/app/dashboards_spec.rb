require 'rails_helper'

RSpec.describe '/app/scores/:score_id/dashboard/' do
  let(:json) { Oj.load(response.body, symbol_keys: true) }
  let(:user) { create(:user, :registered) }
  let(:product) { user.products.first }
  let!(:score) do
    seed_event(id: 1, name: 'visited site')
    create(:score, product: product)
  end

  context 'when signed in' do
    before do
      sign_in(user)
    end

    context 'summary' do
      it 'renders' do
        get "/app/scores/#{score.id}/dashboard/summary"

        expect(json.keys).to include(*%i[
          average_score total_score count over_time
        ])
      end
    end

    context 'charts' do
      it 'renders' do
        get "/app/scores/#{score.id}/dashboard/charts"

        expect(json.keys).to include(*%i[
          quantiles active_users_count score_over_time last_export
        ])
      end
    end

    context 'top_users' do
      it 'renders' do
        get "/app/scores/#{score.id}/dashboard/top_users"

        expect(json.keys).to include(*%i[top_users])
      end
    end

    context 'top_accounts' do
      it 'renders' do
        get "/app/scores/#{score.id}/dashboard/top_accounts"

        expect(json.keys).to include(*%i[top_accounts])
      end
    end

    context 'events' do
      it 'renders' do
        get "/app/scores/#{score.id}/dashboard/events"

        expect(json.keys).to include(*%i[events])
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

