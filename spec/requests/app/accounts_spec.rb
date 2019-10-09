require 'rails_helper'

RSpec.describe 'app/accounts' do
  let(:json) { Oj.load(response.body, symbol_keys: true) }
  let(:product) { user.products.first }
  let!(:score) do
    create(:score, product: product)
  end
  let(:user) { create(:user, :registered) }

  describe 'GET /app/scores/:score_id/accounts-stats' do
    let(:url) { "/app/scores/#{score.id}/accounts-stats" }

    before { fixtures.event('visited site') }

    describe 'when not authenticated' do
      before { get url }

      it 'returns a 401 Unauthenticated' do
        expect(response.status).to eq(401)
        expect(json).to eq(error: 'You need to sign in or sign up before continuing.')
      end
    end

    describe 'when authenticated' do
      before { sign_in(user) }

      describe 'when unauthorized' do
        before do
          user.accounts.first.subscription.update(status: :canceled)
          get url
        end

        it 'returns a 403 Forbidden' do
          expect(response.status).to eq(403)
          expect(json).to eq(
            status: 403,
            messages: ['You are not authorized to access this page.']
          )
        end
      end

      describe 'when authorized' do
        before { get url }

        it 'returns a 200 OK' do
          expect(response.status).to eq(200)
        end
      end
    end
  end

  describe 'GET /app/scores/:score_id/accounts/:id' do
    let!(:profile) do
      fixtures.profile(score.id).weights("visited site" => 1)
    end
    let(:group) { fixtures.group('acme').traits(account_name: 'Acme') }
    let!(:tracked_user) do
      fixtures
        .user('1')
        .calculations(profile, last_seen: -1, score: 1)
        .events_all_time("visited site" => 1)
        .events_by_day("visited site" => [0])
        .group(group)
        .profiles(score.id)
        .traits(email: 'user1@example.com', name: 'Last User')
    end
    let(:url) { "/app/scores/#{score.id}/accounts/#{group.id}" }

    describe 'when signed in' do
      before do
        allow(Gatekeeper).to receive(:enabled?).and_return(true)
        sign_in(user)
        get url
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

        it 'includes frequency' do
          expect(subject).to include(a_hash_including(name: 'frequency', value: 1))
        end
      end

      describe '->last_active_user_name' do
        subject { json[:last_active_user_name] }

        it { should eq 'Last User' }
      end

      describe '->top_events_90_days' do
        subject { json[:top_events_90_days] }

        it { should eq ['visited site'] }
      end

      describe '->top_events_all_time' do
        subject { json[:top_events_all_time] }

        it { should eq ['visited site'] }
      end

      describe '->most_engaged_user_name' do
        subject { json[:most_engaged_user_name] }

        it { should eq 'Last User' }
      end
    end
  end

  describe 'GET /app/scores/:score_id/accounts' do
    let!(:profile) do
      fixtures.profile(score.id).weights(visited_site: 1)
    end
    let(:group) do
      fixtures
        .group('acme')
        .traits(name: 'Acme')
        .calculations(profile.id, { score: 0.5, score_change: 0.25 })
    end
    let!(:tracked_user) do
      fixtures
        .user('1')
        .events_by_day("visited site" => [0])
        .group(group)
        .profiles(profile)
        .traits(email: 'user1@example.com')
    end
    let(:url) { "/app/scores/#{score.id}/accounts" }

    describe 'when signed in' do
      before do
        sign_in(user)
        get url
      end

      it 'returns a 200 status code' do
        expect(response.status).to eq 200
      end

      describe 'the body keys' do
        subject { json.keys }

        it { should include :by }
        it { should include :limit }
        it { should include :offset }
        it { should include :order }
        it { should include :results }
        it { should include :total }
      end

      describe 'the results attribute' do
        subject { json[:results] }

        it { should include a_hash_including(name: 'Acme') }
        it { should include a_hash_including(score: 0.5) }
        it { should include a_hash_including(score_change: 0.25) }
        it { should include a_hash_including(tracking_id: 'acme') }

        describe 'with a request for the frequency column' do
          before { get "#{url}?column[]=frequency" }

          it { should include a_hash_including(frequency: "1/7") }
        end
      end
    end
  end
end
