require 'rails_helper'

RSpec.describe 'GET /app/scores/:score_id/users/:id' do
  let!(:event) { fixtures.event('visited site') }
  let!(:score) { create(:score, product: product, lookback: 1) }
  let!(:user) do
    fixtures
      .user('foo@bar.com', id = 1)
      .profiles(score.id)
      .events_by_day({ event => 0 })
      .traits(email: 'foo@bar.com')
  end
  let(:json) { Oj.load(response.body, symbol_keys: true) }
  let(:app_user) { create(:user, :registered) }
  let(:product) { app_user.products.first }
  let(:url) { "/app/scores/#{score.id}/users/#{user.id}" }

  before do
    fixtures.profile(score.id).weights({ event => 1 })
  end

  context 'when not authenticated' do
    before { get url }

    it 'returns a 401 Unauthenticated' do
      expect(response.status).to eq(401)
    end

    it 'returns a friendly error message' do
      expect(json).to eq(error: 'You need to sign in or sign up before continuing.')
    end
  end

  context 'when authenticated' do
    before { sign_in(app_user) }

    context 'but unauthorized' do
      before do
        app_user.accounts.first.subscription.update(status: :canceled)
        get url
      end

      it 'returns a 403 Forbidden' do
        expect(response.status).to eq(403)
      end

      it 'returns a friendly error message' do
        expect(json).to eq(
          status: 403,
          messages: ['You are not authorized to access this page.']
        )
      end
    end

    context 'when authorized' do
      context 'but the user does not exist in the reporting DB' do
        let(:user) { double id: 20000000 }

        before { get url }

        it 'returns a 404 Not Found' do
          expect(response.status).to eq 404
        end

        it 'returns a friendly error message' do
          expect(json).to eq(status: 404, messages: ['User not found.'])
        end
      end

      context 'and the user exists in the reporting DB' do
        before { get url }

        it 'returns a 200 OK' do
          expect(response.status).to eq 200
        end

        describe 'the keys' do
          subject { json.keys }

          it { should include :account }
          it { should include :adoption }
          it { should include :email }
          it { should include :excluded }
          it { should include :first_seen }
          it { should include :frequency }
          it { should include :id }
          it { should include :last_seen }
          it { should include :score }
          it { should include :score_change }
          it { should include :score_over_time }
          it { should include :segments }
          it { should include :traits }
        end

        describe '->frequency' do
          subject { json[:frequency] }

          it 'returns the change percentage' do
            expect(subject[:changed]).to eq 0
          end

          it 'returns the correct count' do
            expect(subject[:count]).to eq 1
          end

          it 'returns the lookback that was used' do
            expect(subject[:lookback]).to eq 30
          end

          it 'returns the previous count' do
            expect(subject[:previous]).to eq 0
          end
        end

        describe '->adoption' do
          subject { json[:adoption] }

          it 'returns the change percentage' do
            expect(subject[:changed]).to eq 100
          end

          it 'returns the previous rate' do
            expect(subject[:previous]).to eq 0
          end

          it 'returns the adoption rate' do
            expect(subject[:rate]).to eq 100
          end

          it 'returns the lookback that was used' do
            expect(subject[:lookback]).to eq 30
          end
        end

        describe '->traits' do
          subject { json[:traits] }

          it 'includes email' do
            expect(subject)
              .to include(a_hash_including(name: 'email', value: 'foo@bar.com'))
          end

          it 'includes frequency' do
            expect(subject)
              .to include(a_hash_including(name: 'frequency', value: 1))
          end
        end
      end
    end
  end
end
