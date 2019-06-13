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
    before do
      tracked_user = fixtures.user('1').traits(email: 'user1@example.com').group(group)
      fixtures.insert(:profile_users, { profile_id: score.id, user_id: tracked_user.id })
      tracked_user.events_by_day(signed_up: [0])

      tracked_user = fixtures.user('2').traits(email: 'user2@example.com').group('another-group')
      fixtures.insert(:profile_users, { profile_id: score.id, user_id: tracked_user.id })
      tracked_user.events_by_day(visited_site: [0])
    end

    describe 'when signed in' do
      before do
        sign_in(user)
        get "/app/scores/#{score.id}/accounts/#{group.id}/frequencies"
      end

      describe 'the returned JSON' do
        subject { json.keys }

        it { should include(:change) }
        it { should include(:frequency) }
        it { should include(:lookback) }
        it { should include(:over_time) }
      end

      describe '->over_time' do
        subject { json[:over_time] }

        it 'contains an Array of the count of user per day' do
          should eq [{ days_ago: 0, count: 1, emails: 'user1@example.com' }]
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
    end
  end
end
