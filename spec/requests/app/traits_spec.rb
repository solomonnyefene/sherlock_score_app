require 'rails_helper'

RSpec.describe 'GET /app/scores/:score_id/traits' do
  let(:json) { Oj.load(response.body, symbol_keys: true) }
  let(:user) { create(:user, :registered) }
  let(:product) { user.products.first }
  let(:score) do
    fixtures.event('visited site')
    create(:score, product: product)
  end

  context 'when not authenticated' do
    it 'returns a 401 Unauthenticated' do
      get "/app/scores/#{score.id}/traits/email"

      expect(response.status).to eq(401)
      expect(json).to eq(error: 'You need to sign in or sign up before continuing.')
    end
  end

  context 'when authenticated' do
    before { sign_in(user) }

    context 'when unauthorized' do
      before { user.accounts.first.subscription.update(status: :canceled) }

      it 'returns a 403 Forbidden' do
        get "/app/scores/#{score.id}/traits/email"

        expect(response.status).to eq(403)
        expect(json).to eq(
          status: 403,
          messages: ['You are not authorized to access this page.']
        )
      end
    end

    context 'when authorized' do
      context 'without traits' do
        it 'returns a 404' do
          get "/app/scores/#{score.id}/traits/foo"
  
          expect(response.status).to eq(404)
        end
      end
      
      context 'with traits' do
        before do
          fixtures
          .user('foo@bar.com', id = 3)
          .traits(email: 'foo@bar.com')
        end

        it 'returns a 200' do
          get "/app/scores/#{score.id}/traits/email"
  
          expect(response.status).to eq(200)
        end

        it 'returns a 200 for an existing search' do
          get "/app/scores/#{score.id}/traits/email/foo@bar.com"
  
          expect(response.status).to eq(200)
        end

        it 'returns a 404 for a non existing search' do
          get "/app/scores/#{score.id}/traits/email/bar@foo.com"
  
          expect(response.status).to eq(404)
        end
      end
    end
  end
end

