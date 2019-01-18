require 'rails_helper'

RSpec.describe 'GET /app/scores/:score_id/traits' do
  let(:json) { Oj.load(response.body, symbol_keys: true) }
  let(:user) { create(:user, :registered) }
  let(:product) { user.products.first }
  let(:score) do
    fixtures.event('visited site')
    create(:score, product: product)
  end
  let(:reporting_user) { fixtures.user('123', id = 1) }
  let(:user_traits) do
    fixtures.user_trait('foo')
    reporting_user.traits(foo: 'bar')
  end
  let(:group) { fixtures.group('123', id = 1) }
  let(:group_traits) do
    fixtures.group_trait('foo')
    group.traits(foo: 'bar')
  end

  context 'when not authenticated' do
    it 'returns a 401 Unauthenticated' do
      get "/app/scores/#{score.id}/traits/foo?scope=user"

      expect(response.status).to eq(401)
      expect(json).to eq(error: 'You need to sign in or sign up before continuing.')
    end
  end

  context 'when authenticated' do
    before { sign_in(user) }

    context 'when unauthorized' do
      before { user.accounts.first.subscription.update(status: :canceled) }

      it 'returns a 403 Forbidden' do
        get "/app/scores/#{score.id}/traits/foo?scope=user"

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
          get "/app/scores/#{score.id}/traits/foo?scope=user"
  
          expect(response.status).to eq(404)
        end
      end
      
      context 'with user traits' do
        before { user_traits }

        it 'returns a 200' do
          get "/app/scores/#{score.id}/traits/foo?scope=user"
  
          expect(response.status).to eq(200)
        end

        it 'returns a 200 for an existing search' do
          get "/app/scores/#{score.id}/traits/foo/bar?scope=user"
  
          expect(response.status).to eq(200)
        end

        it 'returns a 404 for a non existing search' do
          get "/app/scores/#{score.id}/traits/foo/xyz?scope=user"
  
          expect(response.status).to eq(404)
        end

        it 'returns a 404 for group traits' do
          get "/app/scores/#{score.id}/traits/foo?scope=group"
  
          expect(response.status).to eq(404)
        end
      end

      context 'with group traits' do
        before { group_traits }

        it 'returns a 200' do
          get "/app/scores/#{score.id}/traits/foo?scope=group"
  
          expect(response.status).to eq(200)
        end

        it 'returns a 200 for an existing search' do
          get "/app/scores/#{score.id}/traits/foo/bar?scope=group"
  
          expect(response.status).to eq(200)
        end

        it 'returns a 404 for a non existing search' do
          get "/app/scores/#{score.id}/traits/foo/xyz?scope=group"
  
          expect(response.status).to eq(404)
        end

        it 'returns a 404 for user traits' do
          get "/app/scores/#{score.id}/traits/foo?scope=user"
  
          expect(response.status).to eq(404)
        end
      end
    end
  end
end
