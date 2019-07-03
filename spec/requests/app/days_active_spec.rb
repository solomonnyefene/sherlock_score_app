require 'rails_helper'

RSpec.describe 'scores/days_active' do
  let!(:profile) { fixtures.profile(score.id).weights(visited_site: 1) }
  let!(:score) { create(:score, product: product) }
  let(:another_tracked_user) do
    fixtures
      .user('2')
      .traits(email: 'user2@example.com')
      .group(group)
      .profiles(profile)
  end
  let(:group) { fixtures.group('acme') }
  let(:json) { Oj.load(response.body, symbol_keys: true) }
  let(:product) { user.products.first }
  let(:user) { create(:user, :registered) }
  let(:tracked_user) do
    fixtures
      .user('1')
      .traits(email: 'user1@example.com')
      .group(group)
      .profiles(profile)
  end

  describe '/app/scores/{id}/accounts/{account_id}/days_active' do
    let(:url) { "/app/scores/#{score.id}/accounts/#{group.id}/days_active" }

    before do
      tracked_user.events_by_day("visited site" => [0, -7, -30])
      another_tracked_user.events_by_day("visited site" => [0, -2, -30])
    end

    describe 'when signed in' do
      before do
        sign_in(user)
        get url
      end

      subject { json }

      it 'contains an Array of the count of users per day' do
        expect(json.size).to eq 30
      end

      it do
        should match(
          a_hash_including(
            {
              days_ago: 0,
              count: 2,
              days_active: 1,
              emails: 'user1@example.com,user2@example.com'
            }
          )
        )
      end

      describe 'when passing a lookback value as a URI param' do
        before { get url, params: { lookback: 3 } }

        it 'returns data within that period' do
          should eq [
            { days_ago: 0, count: 2, days_active: 1, emails: 'user1@example.com,user2@example.com' },
            { days_ago: 1, count: 0, days_active: 0, emails: nil },
            { days_ago: 2, count: 1, days_active: 1, emails: 'user2@example.com' }
          ]
        end
      end
    end
  end

  describe '/app/scores/{id}/users/{user_id}/frequencies' do
    let(:url) { "/app/scores/#{score.id}/users/#{another_tracked_user.id}/days_active" }

    before do
      tracked_user.events_by_day(signed_up: [0, -1])
      another_tracked_user.events_by_day(visited_site: [0])
    end

    describe 'when signed in' do
      before do
        sign_in(user)
        get url
      end

      it 'returns data for that user' do
        expect(json.first)
          .to eq({ days_ago: 0, count: 1, days_active: 1, emails: 'user2@example.com' })
      end
    end
  end
end
