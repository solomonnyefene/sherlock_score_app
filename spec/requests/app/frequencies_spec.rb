require 'rails_helper'

RSpec.describe 'scores/frequencies' do
  let(:group) { fixtures.group('acme') }
  let(:json) { Oj.load(response.body, symbol_keys: true) }
  let(:product) { user.products.first }
  let!(:profile) do
    fixtures.profile(score.id).weights(visited_site: 1)
  end
  let!(:score) do
    create(:score, product: product)
  end
  let(:user) { create(:user, :registered) }

  describe '/app/scores/{id}/accounts/{account_id}/frequencies' do
    let(:another_tracked_user) do
      fixtures.user('2').traits(email: 'user2@example.com').group('another-group')
    end
    let(:tracked_user) { fixtures.user('1').traits(email: 'user1@example.com').group(group) }
    let(:url) { "/app/scores/#{score.id}/accounts/#{group.id}/frequencies" }

    before do
      fixtures.insert(:profile_users, { profile_id: score.id, user_id: tracked_user.id })
      tracked_user.events_by_day(signed_up: [0, -7, -8])

      fixtures.insert(:profile_users, { profile_id: score.id, user_id: another_tracked_user.id })
      another_tracked_user.events_by_day(visited_site: [0])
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

        it 'contains an Array of the count of user per day' do
          should eq [
            { days_ago: 0, count: 1, emails: 'user1@example.com' },
            { days_ago: 1, count: 0, emails: nil },
            { days_ago: 2, count: 0, emails: nil },
            { days_ago: 3, count: 0, emails: nil },
            { days_ago: 4, count: 0, emails: nil },
            { days_ago: 5, count: 0, emails: nil },
            { days_ago: 6, count: 0, emails: nil }
          ]
        end
      end

      describe '->frequency' do
        subject { json[:frequency] }

        it { should eq 1 }
      end

      describe '->lookback' do
        subject { json[:lookback] }

        it { should eq score.lookback }
      end

      describe '->changed' do
        subject { json[:changed] }

        it { should eq(-50) }
      end

      describe 'when passing a lookback value as a URI param' do
        before { get "#{url}?lookback=8" }

        it 'returns data within that period' do
          expect(json[:over_time]).to eq [
            { days_ago: 0, count: 1, emails: 'user1@example.com' },
            { days_ago: 1, count: 0, emails: nil },
            { days_ago: 2, count: 0, emails: nil },
            { days_ago: 3, count: 0, emails: nil },
            { days_ago: 4, count: 0, emails: nil },
            { days_ago: 5, count: 0, emails: nil },
            { days_ago: 6, count: 0, emails: nil },
            { days_ago: 7, count: 1, emails: 'user1@example.com' }
          ]
        end

        it 'returns the provided lookback value' do
          expect(json[:lookback]).to eq 8
        end
      end
    end
  end

  describe '/app/scores/{id}/users/{user_id}/frequencies' do
    let(:another_tracked_user) do
      fixtures.user('2').traits(email: 'user2@example.com').group('another-group')
    end
    let(:tracked_user) { fixtures.user('1').traits(email: 'user1@example.com').group(group) }
    let(:url) { "/app/scores/#{score.id}/users/#{another_tracked_user.id}/frequencies" }

    before do
      fixtures.insert(:profile_users, { profile_id: score.id, user_id: tracked_user.id })
      tracked_user.events_by_day(signed_up: [0])

      fixtures.insert(:profile_users, { profile_id: score.id, user_id: another_tracked_user.id })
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
        expect(json[:over_time]).to eq [
          { days_ago: 0, count: 1, emails: 'user2@example.com' },
          { days_ago: 1, count: 0, emails: nil },
          { days_ago: 2, count: 0, emails: nil },
          { days_ago: 3, count: 0, emails: nil },
          { days_ago: 4, count: 0, emails: nil },
          { days_ago: 5, count: 0, emails: nil },
          { days_ago: 6, count: 0, emails: nil }
        ]
      end
    end
  end
end
