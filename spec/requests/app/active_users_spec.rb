require 'rails_helper'

RSpec.describe 'GET /app/scores/:score_id/active_users/:id' do
  let(:json) { Oj.load(response.body, symbol_keys: true) }
  let(:user) { create(:user, :registered) }
  let(:product) { user.products.first }
  let(:event_id) { 1 }
  let(:profile_id) { 1 }
  let(:user_id) { 1 }
  let(:score) do
    seed_score(event_id: event_id, name: 'visited site', weight: 1, profile_id: profile_id)
    create(:score, id: profile_id, product: product, lookback: 1)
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
      context 'when the user does not exist in the reporting DB' do
        let(:user_id) { 10 }

        it 'returns a 404 Not Found' do
          get "/app/scores/#{score.id}/active_users/#{user_id}"

          expect(response.status).to eq 404
          expect(json).to eq(
            status: 404,
            messages: ['Active user not found.']
          )
        end
      end

      context 'when the user exists in the reporting DB' do
        before do
          seed_active_user(id: user_id, profile_id: profile_id, event_id: event_id)
        end

        it 'returns a 200 OK' do
          get "/app/scores/#{score.id}/active_users/#{user_id}"

          p '***' * 30
          p 'Failing test JSON:'
          p json
          p db
          p db.query('SELECT * FROM events;').to_a
          p db.query('SELECT * FROM users;').to_a
          p db.query('SELECT * FROM profile_users;').to_a

          expect(response.status).to eq 200
          expect(json.keys).to include(*%i[
            id email last_seen first_seen account score score_change excluded score_over_time segments traits
          ])
        end
      end
    end
  end
end

