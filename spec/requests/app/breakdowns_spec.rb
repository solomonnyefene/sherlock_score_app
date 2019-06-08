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
    let!(:tracked_user) { fixtures.user('1').group(group).profiles(score.id) }

    before do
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

      describe 'events_by_group' do
        subject { json[:events_by_group] }

        it 'keys by the group name' do
          expect(subject.first).to include group.id
        end

        it 'returns an array of events for each group name' do
          expect(subject.first.last)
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

      describe 'with scored users' do
        before do
          tracked_user.calculations(score.id, { score: 0.6 })
          another_user = fixtures.user('2').group(group).profiles(score.id)
          fixtures
            .insert(:profile_users, {
              profile_id: score.id, user_id: another_user.id
            })
          another_user.calculations(score.id, { score: 0.5 })
          another_user.events_by_day('visited site': [-1])
          fixtures.profile(score.id).weights({ login: 1 })
          another_user.events_by_day('login': [-1])
          get "/app/scores/#{score.id}/breakdowns?scope=user"
        end

        subject { json[:events_by_group].first.first }

        it 'keeps the order by score' do
          should eq tracked_user.id
        end
      end
    end
  end
end
