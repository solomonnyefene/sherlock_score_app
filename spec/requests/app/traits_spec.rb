require 'rails_helper'

RSpec.describe 'app/traits' do
  let(:json) { Oj.load(response.body, symbol_keys: true) }
  let(:product) { user.products.first }
  let(:reporting_user) { fixtures.user('123', id = 1) }
  let(:score) do
    fixtures.event('visited site')
    create(:score, product: product)
  end
  let(:user) { create(:user, :registered) }

  describe 'GET /app/scores/:score_id/traits' do
    let(:group) { fixtures.group('123', id = 1) }
    let(:url) { "/app/scores/#{score.id}/traits/foo?scope=user" }

    describe 'when not authenticated' do
      before { get url }

      it 'returns a 401 Unauthenticated' do
        expect(response.status).to eq(401)
        expect(json).to eq(error: 'You need to sign in or sign up before continuing.')
      end
    end

    describe 'when authenticated' do
      before do
        sign_in(user)
      end

      subject { response.status }

      describe 'and subscription is cancelled' do
        before do
          user.accounts.first.subscription.update(status: :canceled)
          get url
        end

        it 'returns a 403 Forbidden' do
          expect(json).to eq(
            status: 403,
            messages: ['You are not authorized to access this page.']
          )
        end
      end

      describe 'without traits' do
        before { get url }

        it { should eq(404) }
      end

      describe 'with user traits' do
        let!(:user_traits) do
          fixtures.user_trait('foo')
          reporting_user.traits(foo: 'bar')
        end

        before { get url }

        it { should eq(200) }

        describe 'querying for an existing trait' do
          let(:url) { "/app/scores/#{score.id}/traits/foo/bar?scope=user" }

          it { should eq(200) }
        end

        describe 'querying for a non-existent trait' do
          let(:url) { "/app/scores/#{score.id}/traits/foo/xyz?scope=user" }

          it { should eq(404) }
        end

        describe 'querying for a group trait' do
          let(:url) { "/app/scores/#{score.id}/traits/foo?scope=group" }

          it { should eq(404) }
        end
      end

      describe 'with group traits' do
        let!(:group_traits) do
          fixtures.group_trait('foo')
          group.traits(foo: 'bar')
        end
        let(:url) { "/app/scores/#{score.id}/traits/foo?scope=group" }

        before { get url }

        it { should eq(200) }

        describe 'querying for an existing trait' do
          let(:url) { "/app/scores/#{score.id}/traits/foo/bar?scope=group" }

          it { should eq(200) }
        end

        describe 'querying a non-existent trait' do
          let(:url) { "/app/scores/#{score.id}/traits/foo/xyz?scope=group" }

          it { should eq(404) }
        end

        describe 'querying user traits' do
          let(:url) { "/app/scores/#{score.id}/traits/foo?scope=user" }

          it { should eq(404) }
        end
      end
    end
  end

  describe 'GET /app/products/:product_id/traits' do
    let(:url) { "/app/products/#{product.id}/traits" }

    describe 'when not authenticated' do
      before { get url }

      it 'returns a 401' do
        expect(response.status).to eq(401)
      end

      it 'returns an Unauthenticated error message' do
        expect(json).to eq(error: 'You need to sign in or sign up before continuing.')
      end
    end

    describe 'when authenticated' do
      before do
        sign_in(user)
        fixtures.user_trait('foo')
        fixtures.group_trait('bar')
        get url
      end

      it 'returns the user scoped traits' do
        expect(json[0]).to match(a_hash_including(name: 'foo', scope: 'user'))
      end

      it 'returns the group scoped traits' do
        expect(json[1]).to match(a_hash_including(name: 'bar', scope: 'group'))
      end
    end
  end
end
