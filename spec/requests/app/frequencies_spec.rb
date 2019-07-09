require 'rails_helper'

RSpec.describe 'scores/frequencies' do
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

  describe '/app/scores/{id}/accounts/{account_id}/frequencies' do
    let(:url) { "/app/scores/#{score.id}/accounts/#{group.id}/frequencies" }

    before do
      tracked_user.events_by_day("visited site" => [0, -7, -30])
      another_tracked_user.events_by_day("visited site" => [-7, -30])
    end

    describe 'when signed in' do
      before do
        sign_in(user)
        get url
      end

      describe 'the returned JSON' do
        subject { json.keys }

        it { should include(:changed) }
        it { should include(:frequency) }
        it { should include(:lookback) }
        it { should include(:over_time) }
      end

      describe '->over_time' do
        subject { json[:over_time] }

        it 'contains an Array of the count of users per day' do
          expect(json[:over_time].size).to eq 31
        end

        it do
          should match(
            a_hash_including({
              days_ago: 0,
              count: 1,
              days_active: 1,
              emails: 'user1@example.com',
              user_ids: tracked_user.id.to_s
            })
          )
        end
      end

      describe '->frequency' do
        subject { json[:frequency] }

        it { should eq 1 }
      end

      describe '->lookback' do
        subject { json[:lookback] }

        it { should eq 30 }
      end

      describe '->changed' do
        subject { json[:changed] }

        it { should eq(-50) }
      end

      describe 'when passing a lookback value as a URI param' do
        before { get url, params: { lookback: 2 } }

        it 'returns data within that period' do
          user_ids = [tracked_user.id, another_tracked_user.id].sort.join(',')
          expect(json[:over_time]).to eq [
            { days_ago: 0, count: 1, days_active: 1, emails: 'user1@example.com', user_ids: tracked_user.id.to_s },
            { days_ago: 1, count: 2, days_active: 1, emails: 'user1@example.com,user2@example.com', user_ids: user_ids },
            { days_ago: 2, count: 2, days_active: 1, emails: 'user1@example.com,user2@example.com', user_ids: user_ids }
          ]
        end

        it 'returns the provided lookback value' do
          expect(json[:lookback]).to eq 2
        end
      end
    end
  end

  describe '/app/scores/{id}/users/{user_id}/frequencies' do
    let(:url) { "/app/scores/#{score.id}/users/#{another_tracked_user.id}/frequencies" }

    before do
      tracked_user.events_by_day(signed_up: [0])
      another_tracked_user.events_by_day(visited_site: [0])
    end

    describe 'when signed in' do
      before do
        tracked_user.events_by_day(signed_up: [-1])
        sign_in(user)
        get url
      end

      it 'returns the correct frequency for that user' do
        expect(json[:frequency]).to eq 1
      end

      it 'returns data for that user' do
        expect(json[:over_time].first)
          .to eq(
            { days_ago: 0, count: 1, days_active: 1, emails: 'user2@example.com', user_ids: another_tracked_user.id.to_s }
          )
      end
    end
  end
end
