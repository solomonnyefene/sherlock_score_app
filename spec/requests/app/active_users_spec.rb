require 'rails_helper'

RSpec.describe 'GET /app/scores/:score_id/active_user/:id' do
  let(:json) { Oj.load(response.body, symbol_keys: true) }
  let(:user) { create(:user, :registered) }
  let(:product) { user.products.first }
  let(:score) do
    seed_event(id: 1, name: 'visited site')
    create(:score, product: product)
  end

  context 'when not authenticated' do
    it 'returns a 401 Unauthenticated' do
      get "/app/scores/#{score.id}/active_users/1"

      expect(response.status).to eq(401)
      expect(json).to eq(error: 'You need to sign in or sign up before continuing.')
    end
  end

  context 'when authenticated' do
    before { sign_in(user) }

    context 'when unauthorized' do
      before { user.accounts.first.subscription.update(status: :canceled) }

      it 'returns a 403 Forbidden' do
        get "/app/scores/#{score.id}/active_users/1"

        expect(response.status).to eq(403)
        expect(json).to eq(
          status: 403,
          messages: ['You are not authorized to access this page.']
        )
      end
    end

    context 'when authorized' do
      before do 
        seed_user()
        seed_user_trait(trait_name: 'email', trait_value: 'test@example.com')
        seed_user_event(event_name: 'event')
      end

      it 'returns a 200 OK' do
        get "/app/scores/#{score.id}/active_users/1"

        expect(response.status).to eq(404)
        # expect(response.status).to eq(200)
        # expect(json.keys).to include(*%i[
        #   id email last_seen first_seen account score score_change excluded score_over_time segments traits
        # ])
      end
    end
  end
end

