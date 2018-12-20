require 'rails_helper'

RSpec.describe 'GET /app/scores/:score_id/active_users/:id' do
  let(:json) { Oj.load(response.body, symbol_keys: true) }
  let(:app_user) { create(:user, :registered) }
  let(:product) { app_user.products.first }

  let!(:event) { fixtures.event('visited site') }

  let!(:score) { create(:score, product: product, lookback: 1) }

  let!(:user) do
    fixtures
      .user('foo@bar.com', id = 1)
      .profiles(score.id)
      .events_by_day({ event => -1 })
  end

  before do
    seed(
      table: 'event_weights',
      columns: %w[event_id weight profile_id],
      values: [event.id, 1, score.id]
    )
    seed(
      table: 'score_parameters',
      columns: %w[profile_id duration lambda],
      values: [score.id, 1, 0.1]
    )
  end

  context 'when not authenticated' do
    it 'returns a 401 Unauthenticated' do
      get "/app/scores/#{score.id}/active_users/#{user.id}"

      expect(response.status).to eq(401)
      expect(json).to eq(error: 'You need to sign in or sign up before continuing.')
    end
  end

  context 'when authenticated' do
    before { sign_in(app_user) }

    context 'when unauthorized' do
      before { app_user.accounts.first.subscription.update(status: :canceled) }

      it 'returns a 403 Forbidden' do
        get "/app/scores/#{score.id}/active_users/#{user.id}"

        expect(response.status).to eq(403)
        expect(json).to eq(
          status: 403,
          messages: ['You are not authorized to access this page.']
        )
      end
    end

    context 'when authorized' do
      context 'when the user does not exist in the reporting DB' do
        it 'returns a 404 Not Found' do
          get "/app/scores/#{score.id}/active_users/2000000000"

          expect(response.status).to eq 404
          expect(json).to eq(
            status: 404,
            messages: ['Active user not found.']
          )
        end
      end

      context 'when the user exists in the reporting DB' do
        it 'returns a 200 OK' do
          get "/app/scores/#{score.id}/active_users/#{user.id}"

          expect(response.status).to eq 200
          expect(json.keys).to include(*%i[
            id email last_seen first_seen account score score_change excluded score_over_time segments traits
          ])
        end
      end
    end
  end
end

