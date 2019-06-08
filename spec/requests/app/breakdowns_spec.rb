require 'rails_helper'

RSpec.describe 'Breakdowns' do
  let!(:score) { create(:score, product: product) }
  let(:json) { Oj.load(response.body, symbol_keys: true) }
  let(:product) { user.products.first }
  let(:user) { create(:user, :registered) }

  describe '/app/scores/{id}/breakdowns' do
    let!(:group) do
      fixtures
        .group('acme')
        .traits(account_name: 'Acme')
        .calculations(score.id, { score: 0.5 })
    end

    before do
      tracked_user = fixtures.user('1').group(group).profiles(score.id)
      fixtures
        .insert(:profile_users, {
          profile_id: score.id, user_id: tracked_user.id
        })
      fixtures.profile(score.id).weights({ 'visited site': 1 })
      tracked_user.events_by_day('visited site': [-1])
    end

    describe 'when signed in' do
      before do
        sign_in(user)
        get "/app/scores/#{score.id}/breakdowns"
      end

      describe 'the returned JSON' do
        subject { json }

        it { should have_key :events_by_group }
      end

      describe 'the events_by_group key' do
        subject { json[:events_by_group] }

        it 'keys by the group name' do
          expect(subject.keys).to include group.id.to_s.to_sym
        end

        it 'returns an array of events for each group name' do
          expect(subject[group.id.to_s.to_sym])
            .to eq [{
              count: 1,
              group_id: group.id,
              group_name: 'Acme',
              name: 'visited site',
              score: 0.5
            }]
        end
      end

      describe 'the columns key' do
        subject { json[:columns] }

        it 'returns an Array of all the event names' do
          should eq(['visited site'])
        end
      end
    end
  end
end
